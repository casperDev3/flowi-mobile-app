/**
 * components/shared/SheetModal.tsx
 *
 * Реюзабельний bottom-sheet компонент.
 *
 * Анімація: лише проявлення — backdrop і вміст opacity 0→1
 *           (Motion.popup.enter, ease-out), без виїзду/пружини.
 * Закриття: зникнення opacity → 0 (Motion.popup.exit) → onClose після нього
 * Свайп:    GestureDetector (Pan) на grabber-зоні зверху листа — палець
 *           рухає лист; поріг 120 px або velocity > 800 px/s → закриття
 *           (далі — те саме зникнення з місця, куди лист дотягли).
 * Reduced motion: без анімацій (миттєво).
 *
 * ШИРОКЕ ВІКНО (рішення 6): prop `presentation`
 *   'auto'   (default) — телефон: bottom-sheet; планшет: центрований діалог
 *   'sheet'  — завжди bottom-sheet (на широкому — центрована колонка внизу)
 *   'dialog' — на широкому центрований діалог (Layout.dialogMaxWidth)
 *   'side'   — на широкому панель праворуч на всю висоту (Layout.sidePanelWidth),
 *              проявляється на місці, свайп праворуч закриває
 * На compact усі варіанти — bottom-sheet (resolveSheetPresentation).
 *
 * Props:
 *   visible         — показати/сховати лист
 *   onClose         — callback після завершення анімації закриття
 *   children        — вміст листа (BlurView + форма тощо)
 *   maxHeight?      — (зарезервовано; висота контролюється children)
 *   backdropDismiss — тап по бекдропу закриває (default: true)
 *   presentation    — див. вище (default: 'auto')
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { NavigationContext } from '@react-navigation/native';
import * as SafeArea from 'react-native-safe-area-context';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Motion, popupEnterTiming, popupExitTiming } from '@/constants/motion';
import { type SheetPresentation, resolveSheetPresentation } from '@/constants/tokens';
import { useDSTheme } from '@/components/shared/useDSTheme';
import { dialogColumnStyle, sheetColumnStyle, sidePanelColumnStyle } from '@/hooks/use-content-width';
import { useResponsive } from '@/hooks/use-responsive';
import { useAndroidNavInset } from '@/hooks/use-android-nav-inset';
import { useI18n } from '@/store/i18n';
import { glassOf } from '@/components/shared/dsTheme';
import { OverlayScrim } from '@/components/ds/OverlaySurface';

// ─── Constants ────────────────────────────────────────────────────────────────

const SWIPE_THRESHOLD = 120;   // px
const VEL_THRESHOLD   = 800;   // px/s

// ─── Props ────────────────────────────────────────────────────────────────────

/** Нижнє поле аркуша; на Android до нього додається inset панелі навігації. */
const SHEET_BASE_BOTTOM = Platform.OS === 'ios' ? 34 : 16;

export interface SheetModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Зарезервовано; children самі контролюють свою висоту. */
  maxHeight?: number;
  /** Тап по бекдропу закриває лист (default: true). */
  backdropDismiss?: boolean;
  /** Як показати на широкому вікні (default: 'auto' → діалог). */
  presentation?: SheetPresentation;
  /**
   * Де стоїть рядок «ручка + ✕».
   *   'outside' (default) — над вмістом, як завжди.
   *   'inside'  — SheetModal свій рядок НЕ малює; вміст ставить
   *               `<SheetHandle />` усередину власної картки. Для коротких
   *               карток (швидке створення): рядок над карткою висів у повітрі
   *               на бекдропі окремо від неї і з клавіатурою «стрибав» разом
   *               із прозорим проміжком.
   */
  handle?: 'outside' | 'inside';
  /**
   * Викликається перед закриттям самим аркушем (бекдроп, ✕, свайп, «Назад»).
   * Повертає false — аркуш лишається відкритим (напр. «Відкинути чернетку?»).
   * Зовнішнє закриття через visible=false його не викликає.
   */
  beforeClose?: () => boolean | Promise<boolean>;
  /**
   * ✕ у рядку ручки (default: так). SHEET-DOUBLE-X: false — коли вміст уже
   * малює власну ✕ у своїй шапці; ручка й свайп лишаються.
   */
  showClose?: boolean;
}

interface SheetHandleContextValue {
  close: () => void;
  gesture: ReturnType<typeof Gesture.Pan>;
  showGrabber: boolean;
  closeLabel: string;
}

const SheetHandleContext = React.createContext<SheetHandleContextValue | null>(null);

/**
 * Рядок «ручка + ✕» усередині картки (SheetModal handle="inside").
 * Поза SheetModal нічого не малює — компонент можна лишати у вмісті, який
 * буває показаний і не аркушем (колонка планшета).
 */
export function SheetHandle({ color = 'rgba(128,128,128,0.6)' }: { color?: string }) {
  const ctx = React.useContext(SheetHandleContext);
  if (!ctx) return null;
  return (
    <GestureDetector gesture={ctx.gesture}>
      <View style={[styles.handleRow, styles.handleRowInside]}>
        <View style={{ flex: 1 }} />
        {ctx.showGrabber && <View style={styles.handle} />}
        <View style={{ flex: 1, alignItems: 'flex-end' }}>
          <TouchableOpacity
            onPress={ctx.close}
            style={styles.closeBtn}
            accessibilityLabel={ctx.closeLabel}
            accessibilityRole="button"
          >
            <IconSymbol name="xmark" size={16} color={color} />
          </TouchableOpacity>
        </View>
      </View>
    </GestureDetector>
  );
}

/**
 * Верхній інсет без вимоги провайдера: у тестах і ізольованому рендері
 * `useSafeAreaInsets()` кидає (або модуль підмінений без контексту), а
 * аркушу там досить нуля. Гілка залежить лише від модуля — порядок хуків
 * стабільний.
 */
function useSheetTopInset(): number {
  const ctx = (SafeArea as { SafeAreaInsetsContext?: React.Context<{ top: number } | null> }).SafeAreaInsetsContext;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  if (ctx) return React.useContext(ctx)?.top ?? 0;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return SafeArea.useSafeAreaInsets?.().top ?? 0;
  } catch {
    return 0;
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export function SheetModal({
  visible,
  onClose,
  children,
  backdropDismiss = true,
  presentation = 'auto',
  handle = 'outside',
  beforeClose,
  showClose = true,
}: SheetModalProps) {
  // SHEET-SAFE-AREA: верх аркуша ніколи не заходить під статус-бар / Dynamic
  // Island — коли клавіатура підняла довгу форму, аркуш стискається
  // (flexShrink), а прокручується його вміст.
  const topInset = useSheetTopInset();
  const beforeCloseRef = useRef(beforeClose);
  beforeCloseRef.current = beforeClose;
  const reduced = useReducedMotion() ?? false;
  const { width, isWide, sizeClass } = useResponsive();
  // Android edge-to-edge: аркуш інакше ховає низ під панеллю навігації.
  const navInset = useAndroidNavInset();
  const mode = resolveSheetPresentation(presentation, sizeClass);
  // I18N-06: ця модалка обгортає КОЖНУ шторку застосунку, тож
  // захардкоджене «Закрити» озвучувало українською й англійський інтерфейс.
  const { tr } = useI18n();
  // DS v2: ✕-чип — surface.elevated + text.primary.
  const { t } = useDSTheme();
  /**
   * На широкому вікні рядок «ручка + ✕» висить над карткою на бекдропі —
   * сірий гліф без підкладки там майже не видно (аудит iPad). Тож ✕ отримує
   * власну суцільну круглу підкладку. Телефонний аркуш лишається як був.
   */
  const closeChip = mode !== 'sheet' || isWide;

  /**
   * `mounted` — утримує Modal у DOM під час exit-анімації.
   * Встановлюється в true при відкритті, в false після exit-анімації.
   */
  const [mounted, setMounted] = useState(false);
  const isClosingRef = useRef(false);

  // Завжди тримаємо актуальний onClose без додавання в useCallback deps.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const backdropOpacity = useSharedValue(0);
  /**
   * Зсув листа від пальця: по Y для sheet, по X для side. Відкриття й
   * закриття його НЕ анімують (лише прозорість) — у спокої завжди 0.
   */
  const translateY      = useSharedValue(0);
  /** Прозорість вмісту — проявлення/зникнення в усіх режимах. */
  const contentOpacity  = useSharedValue(0);

  // ── Анімація закриття (стабільна — deps змінюються рідко) ─────────────────
  const runClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const done = () => {
      setMounted(false);
      onCloseRef.current();
    };

    if (reduced) {
      backdropOpacity.value = 0;
      contentOpacity.value = 0;
      done();
      return;
    }

    backdropOpacity.value = withTiming(0, popupExitTiming);
    contentOpacity.value = withTiming(0, popupExitTiming, (finished) => {
      if (finished) runOnJS(done)();
    });
  }, [reduced, backdropOpacity, contentOpacity]);

  /** Закриття за дією користувача — з можливістю відмовитись (beforeClose). */
  const triggerClose = useCallback(() => {
    if (isClosingRef.current) return;
    const guard = beforeCloseRef.current;
    if (!guard) { runClose(); return; }
    void Promise.resolve(guard()).then((ok) => {
      if (ok) {
        runClose();
      } else {
        // Свайп міг відтягнути аркуш — повертаємо на місце.
        translateY.value = withSpring(0, Motion.spring.gentle);
        backdropOpacity.value = withTiming(0.5, { duration: Motion.duration.fast });
      }
    });
  }, [runClose, translateY, backdropOpacity]);

  /**
   * Екран під аркушем втратив фокус (диплінк віджета, перехід на іншу
   * вкладку/маршрут). RN Modal — окреме нативне вікно поверх УСЬОГО, тож без
   * цього аркуш (напр. «Фільтри» фінансів) лишався висіти над новим екраном.
   * Закриваємо миттєво, без exit-анімації: екрана під ним уже не видно.
   */
  const navigation = React.useContext(NavigationContext);
  useEffect(() => {
    if (!navigation || !mounted) return;
    return navigation.addListener('blur', () => {
      if (isClosingRef.current) return;
      isClosingRef.current = true;
      backdropOpacity.value = 0;
      contentOpacity.value = 0;
      setMounted(false);
      onCloseRef.current();
    });
  }, [navigation, mounted, backdropOpacity, contentOpacity]);

  // ── Монтуємо при відкритті ────────────────────────────────────────────────
  useEffect(() => {
    if (visible && !mounted) {
      isClosingRef.current = false;
      setMounted(true);
    }
  }, [visible, mounted]);

  // ── Зовнішнє закриття: батько встановив visible=false ─────────────────────
  useEffect(() => {
    if (!visible && mounted && !isClosingRef.current) {
      runClose();
    }
  }, [visible, mounted, runClose]);

  // ── Анімація входу після монтування ──────────────────────────────────────
  useEffect(() => {
    if (!mounted) {
      // Скидаємо для наступного відкриття
      backdropOpacity.value = 0;
      translateY.value = 0;
      contentOpacity.value = 0;
      return;
    }
    // Не анімуємо, якщо вже закриваємось
    if (isClosingRef.current) return;

    translateY.value = 0;
    if (reduced) {
      backdropOpacity.value = 0.5;
      contentOpacity.value = 1;
    } else {
      backdropOpacity.value = withTiming(0.5, popupEnterTiming);
      contentOpacity.value = withTiming(1, popupEnterTiming);
    }
    // backdropOpacity/translateY/contentOpacity — стабільні SharedValue-об'єкти (refs)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, reduced]);

  // ── Pan gesture лише на grabber-зоні ─────────────────────────────────────
  // sheet — тягнемо вниз; side — праворуч; діалог свайпом не закривається
  // (хрестик, Esc/back і тап по бекдропу).
  const horizontal = mode === 'side';
  const panBase = Gesture.Pan().enabled(mode !== 'dialog');
  const panGesture = (horizontal
    ? panBase.activeOffsetX([8, 9_999])   // лише навмисне тягнення праворуч
    : panBase.activeOffsetY([8, 9_999]))  // лише навмисне тягнення вниз
    .onUpdate((e) => {
      // Переміщуємо лист слідом за пальцем (тільки до краю, з якого виїхав)
      const t = horizontal ? e.translationX : e.translationY;
      if (t > 0) {
        translateY.value = t;
      }
    })
    .onEnd((e) => {
      const t = horizontal ? e.translationX : e.translationY;
      const v = horizontal ? e.velocityX : e.velocityY;
      if (t > SWIPE_THRESHOLD || v > VEL_THRESHOLD) {
        // Закриваємо
        runOnJS(triggerClose)();
      } else {
        // Повертаємо у відкрите положення
        translateY.value = withSpring(0, Motion.spring.gentle);
        backdropOpacity.value = withTiming(0.5, { duration: Motion.duration.fast });
      }
    });

  // ── Animated styles ───────────────────────────────────────────────────────
  // backdropOpacity живе в шкалі 0…0.5 (історично — непрозорість чорного
  // шару); «брудне» затемнення OverlayScrim має власну щільність, тож шар
  // проявляємо повністю: 0.5 → 1.
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, backdropOpacity.value * 2),
  }));

  const sheetStyle = useAnimatedStyle(() => (
    horizontal
      ? { transform: [{ translateX: translateY.value }], opacity: contentOpacity.value }
      : { transform: [{ translateY: translateY.value }], opacity: contentOpacity.value }
  ));

  /**
   * Ширина колонки береться з useResponsive() — тобто з ВІКНА, а не з
   * screenContentWidth(): Modal у RN — окреме нативне вікно на весь екран,
   * сайдбара в ньому немає, і віднімання його 232pt зсунуло б аркуш ліворуч
   * від центру.
   *
   * Статичні стилі стоять ПЕРЕД анімованим: Reanimated дописує transform
   * поверх масиву, і зворотний порядок з'їв би translateY.
   */
  const columnStyle =
    mode === 'side' ? sidePanelColumnStyle(width)
    : mode === 'dialog' ? dialogColumnStyle()
    : sheetColumnStyle(isWide);
  const outerStyle =
    mode === 'side' ? styles.outerSide
    : mode === 'dialog' ? [styles.outerDialog, { paddingTop: Math.max(32, topInset + 8) }]
    : [styles.outer, { paddingTop: topInset + 8 }];
  const navPad = navInset > 0 ? { paddingBottom: SHEET_BASE_BOTTOM + navInset } : null;
  const wrapperStyle =
    mode === 'side' ? [styles.wrapper, styles.wrapperSide, navPad]
    : mode === 'dialog' ? [styles.wrapper, styles.wrapperDialog]
    : [styles.wrapper, navPad];

  // ── Рендер ────────────────────────────────────────────────────────────────
  if (!mounted) return null;

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={triggerClose}
    >
      {/* RN Modal — окреме нативне вікно: жестам потрібен власний root. */}
      <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Backdrop — тільки візуальний, без перехоплення дотиків.
            Layout System v2.4: «брудне» затемнення — scrim + легкий блюр фону
            (iOS), щоб крізь аркуш не читався вміст під ним. */}
        <Animated.View
          style={[StyleSheet.absoluteFill, backdropStyle]}
          pointerEvents="none"
        >
          <OverlayScrim />
        </Animated.View>

        {/* Dismiss-область (за листом) */}
        {backdropDismiss && (
          <Pressable
            accessible={false}
            importantForAccessibility="no"
            style={StyleSheet.absoluteFill}
            onPress={triggerClose}
          />
        )}

        {/* Контейнер листа (flex-end) */}
        <View style={outerStyle} pointerEvents="box-none">
          <Animated.View style={[columnStyle, sheetStyle]}>
            {/*
             * Pressable зупиняє поширення дотиків до backdrop dismiss-Pressable.
             * Дочірні ScrollView/TextInput/кнопки перехоплюють свої дотики
             * у звичному порядку (глибший view — вищий пріоритет у RN).
             *
             * accessible={false} ОБОВ'ЯЗКОВЕ. Pressable з onPress на iOS
             * сам стає елементом доступності й склеює ВСЕ піддерево в один
             * вузол: VoiceOver читає аркуш однією фразою на 40+ підписів і
             * не має всередині жодного керованого контролу (NAT-03). Тут
             * Pressable існує лише заради stopPropagation — озвучувати в
             * ньому нічого. На onPress і на accessibilityViewIsModal прапорець
             * не впливає: модальна ізоляція лишається на цій самій обгортці.
             */}
            <Pressable
              style={wrapperStyle}
              onPress={(e) => e.stopPropagation()}
              accessible={false}
              accessibilityViewIsModal
              importantForAccessibility="yes"
            >

              {/* Grabber-зона: GestureDetector + handle + xmark */}
              {handle === 'outside' && (
              <GestureDetector gesture={panGesture}>
                <View style={styles.handleRow}>
                  <View style={{ flex: 1 }} />
                  {/* Ручка лише в аркуші: діалог не тягнуть, а панель
                      тягнуть убік — горизонтальна риска обіцяла б інше. */}
                  {mode === 'sheet' && <View style={styles.handle} />}
                  <View style={{ flex: 1, alignItems: 'flex-end' }}>
                    {showClose ? (<>
                    {/* Ціль 44×44 (HIG) і на телефоні, і чипом на широкому вікні. */}
                    <TouchableOpacity
                      onPress={triggerClose}
                      accessibilityLabel={tr.close}
                      accessibilityRole="button"
                      testID="sheet-close"
                      style={closeChip
                        ? [styles.closeTarget, styles.closeChip, styles.closeChipTarget, { backgroundColor: glassOf(t).sheet }]
                        : styles.closeTarget}
                    >
                      <IconSymbol
                        name="xmark"
                        size={closeChip ? 15 : 17}
                        color={closeChip ? t.text.primary : t.text.secondary}
                      />
                    </TouchableOpacity>
                    </>) : <View style={styles.closeTarget} />}
                  </View>
                </View>
              </GestureDetector>
              )}

              {/* Вміст (BlurView + ScrollView + форма) */}
              <SheetHandleContext.Provider value={{ close: triggerClose, gesture: panGesture, showGrabber: mode === 'sheet', closeLabel: tr.close }}>
                {children}
              </SheetHandleContext.Provider>

            </Pressable>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // alignItems тут НЕ ставимо: 'center' стиснув би аркуш до ширини вмісту
  // на телефоні. Центрування робить сам аркуш через alignSelf.
  outer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  // Діалог: по центру з полями, щоб бекдроп лишався видимим з усіх боків.
  outerDialog: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  // Панель: притиснута праворуч на всю висоту.
  outerSide: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  // flexShrink: 1 — щоб аркуш, вищий за вікно (клавіатура + довга форма),
  // віддавав висоту внутрішньому ScrollView замість виїзду за край екрана.
  // Див. sheetSurfaceStyle у hooks/use-content-width.ts.
  wrapper: {
    paddingHorizontal: 12,
    paddingBottom: SHEET_BASE_BOTTOM,
    flexShrink: 1,
  },
  wrapperDialog: {
    paddingBottom: 0,
  },
  wrapperSide: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 28 : 16,
  },
  handleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 4,
    minHeight: 48,
  },
  closeTarget: {
    width: 44,
    height: 44,
    marginRight: -8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Усередині картки: без власних бокових полів (їх дає картка), ✕ — 44×44.
  handleRowInside: {
    paddingVertical: 0,
    paddingHorizontal: 0,
    minHeight: 32,
    marginTop: -8,
    marginBottom: 4,
  },
  closeBtn: {
    width: 44,
    height: 44,
    marginRight: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // ✕ на широкому вікні: суцільне коло, видиме на затемненому бекдропі.
  closeChip: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#111113',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  closeChipTarget: {
    width: 44,
    height: 44,
    marginRight: 0,
  },
  handle: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(128,128,128,0.35)',
  },
});
