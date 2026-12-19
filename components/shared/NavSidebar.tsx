import { Atlas } from '@/constants/atlas';
import { brandMark } from '@/constants/brand';
import { Image } from 'expo-image';
/**
 * components/shared/NavSidebar.tsx
 *
 * Постійна бічна навігація для широкого екрана.
 *
 * Замінює нижні таби, а не доповнює їх: два конкурентні набори навігації
 * на одному екрані змушують щоразу вирішувати, яким користуватися.
 * На вузькому екрані сайдбар не рендериться взагалі — там таби.
 *
 * Групи згортаються, бо повний перелік не влазить: 17 пунктів по 44pt (мінімум
 * тач-таргета за HIG, нижче не можна) плюс заголовки й бренд — це ~950pt проти
 * 834pt висоти альбомного 11″ iPad. Тобто до цього сайдбар скролився ЗАВЖДИ, і
 * останні пункти доводилося шукати прокруткою в панелі, сенс якої — бачити
 * розділи без пошуку.
 *
 * Згорнутість запам'ятовується локально (saveData, не saveSynced): це
 * налаштування ЦЬОГО екрана, а не дані користувача. На телефоні сайдбара немає
 * зовсім, а на 13″ iPad усе влазить і без згортання — синхронізувати такий
 * вибір між пристроями означало б нав'язувати вибір, зроблений для іншої
 * діагоналі.
 *
 * Вимкнені модулі — протилежний випадок і тому інше сховище: це вибір про
 * склад продукту, а не про розмір екрана, тож він лежить у синхронізованому
 * 'ui_preferences' (store/ui-preferences.ts) і діє на всіх пристроях. Пункт
 * вимкненого модуля зникає зі списку (visibleNavGroups); дані модуля при
 * цьому не видаляються — ховається лише вхід.
 *
 * РЕЙКА (рішення 6). На medium (600–839, iPad у портреті) повний сайдбар
 * забирав 232pt із ~744 — третину екрана, і сітки карток падали в одну
 * колонку. Там за замовчуванням «рейка» 76pt: лише іконки (підпис — у
 * accessibilityLabel), заголовки груп — кнопки-шеврони. Кнопка вгорі
 * розгортає/згортає сайдбар; вибір запам'ятовується окремо для кожного класу
 * вікна (components/shared/sidebar-mode.ts — його ж читає useScreenWidth()).
 *
 * ШПИЛЬКА (планшет, 11.2026). Повний сайдбар буває у двох станах:
 *   • ЗАКРІПЛЕНИЙ (шпилька залита) — стоїть поруч із вмістом і штовхає його,
 *     як і раніше; не згортається сам. Це режим 'full' у sidebar-mode;
 *   • НЕЗАКРІПЛЕНИЙ — під ним лежить рейка 76pt, а розгорнутий сайдбар
 *     виїжджає ПОВЕРХ вмісту («брудне скло» OverlaySurface + легке
 *     затемнення). Тап поза ним, «Назад» (Android), жест VoiceOver «Escape»
 *     (і Esc на вебі) або перехід на пункт — згортають назад у рейку.
 * Кнопка-шпилька стоїть поруч зі шевроном «згорнути». Вибір запам'ятовується
 * локально для класу вікна (той самий ключ 'nav_sidebar_mode', що й раніше:
 * закріплений = 'full', ні = 'rail'), тож наявні налаштування не губляться.
 *
 * ГРУПИ ПЛАНШЕТА: «Сьогодні» (Огляд) — над «Роботою», «Інтеграції» — у «Ще»,
 * закріплені розділи — одразу під Оглядом зі шпилькою (tabletNavGroups,
 * applyPinnedSections у constants/nav.ts; закріплення — синхронізоване поле
 * ui_preferences.pinnedSections, components/shared/pinned-sections.ts).
 * Шухляда телефона (variant="drawer") лишається з маніфестом як є.
 */
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OverlayScrim, OverlaySurface } from '@/components/ds/OverlaySurface';
import { usePinnedSections } from '@/components/shared/pinned-sections';
import { useSidebarStrings } from '@/components/shared/sidebar-strings';
import { useMotion } from '@/hooks/use-motion';

import { NotificationBadge } from '@/components/notifications/NotificationBadge';
import {
  getSidebarOverrides,
  setSidebarOverride,
  setSidebarOverrides,
  useNavSidebarMode,
  type SidebarOverrides,
} from '@/components/shared/sidebar-mode';
import type { NavItem } from '@/constants/nav';
import { ActiveTimersSidebarCard } from '@/components/time/ActiveTimersSidebarCard';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { popupFadeIn } from '@/constants/motion';
import { Layout } from '@/constants/tokens';
import { GlassBackdrop } from '@/components/ds/Glass';
import { fontFamily, moduleAccent, radius, type GlassAccent, type ModuleKey } from '@/constants/theme';
import { dsTokens, glassTokens } from '@/hooks/use-ds';
import { useReduceTransparency } from '@/hooks/use-reduce-transparency';
import { useResponsive } from '@/hooks/use-responsive';
import { useTimerContext } from '@/store/timer-context';
import {
  DEFAULT_COLLAPSED_GROUP_IDS,
  SIDEBAR_WIDTH,
  applyPinnedSections,
  groupHasActiveItem,
  isPinnableNavItem,
  isGroupCollapsed,
  isNavItemActive,
  menuNavGroups,
  navGroupsFor,
  sanitizeCollapsedGroupIds,
  tabletNavGroups,
  toggleCollapsedGroupId,
  visibleNavGroups,
} from '@/constants/nav';
import { useAuth } from '@/store/auth';
import { useI18n } from '@/store/i18n';
import { loadData, saveData } from '@/store/storage';
import { useUiModules } from '@/store/ui-preferences';

// Ширина живе в constants/nav.ts: її читають і хуки компонування, а імпорт
// звідси тягнув би в них i18n і AsyncStorage.
export { SIDEBAR_WIDTH } from '@/constants/nav';

const COLLAPSED_KEY = 'nav_collapsed_groups';

/**
 * Акцент пункту меню (DS v2.1): модуль → glass.moduleAccent. Пункти без
 * модуля — «Сьогодні», «Налаштування», адмінка — лавандові (бренд).
 */
const MODULE_TO_ACCENT_KEY: Partial<Record<string, ModuleKey>> = {
  tasks: 'tasks', projects: 'projects', meetings: 'calendar', time: 'time', notes: 'notes',
  integrations: 'integrations', finance: 'finance', budget: 'finance', subscriptions: 'finance',
  banks: 'finance', health: 'health', workouts: 'workouts', training: 'training', menu: 'menu',
  containers: 'containers', archive: 'archive', ideas: 'ideas', bugs: 'ideas',
};
export function navItemAccent(item: Pick<NavItem, 'module'>): GlassAccent {
  const key = item.module ? MODULE_TO_ACCENT_KEY[item.module] : undefined;
  return key ? moduleAccent[key] : 'lavender';
}
/** Вибір «рейка/повний» за класом вікна — локально, як і згорнуті групи. */
const MODE_KEY = 'nav_sidebar_mode';

/**
 * Omni (DS v2.2): `variant="drawer"` — той самий сайдбар у шухляді телефона
 * (components/shared/SidebarDrawer.tsx): завжди повний, без перемикача
 * «рейка/повний», зі своєю шириною й кнопкою «Закрити»; після переходу
 * шухляда закривається (`onNavigate`).
 */
export type NavSidebarProps = {
  pathname: string;
  isDark: boolean;
  variant?: 'docked' | 'drawer';
  /** Ширина шухляди (лише variant="drawer"). */
  width?: number;
  /** Після переходу на пункт (шухляда закривається). */
  onNavigate?: () => void;
  /** Кнопка «Закрити» у шапці шухляди. */
  onClose?: () => void;
  /**
   * Низ шухляди (Layout System v2.4): перемикач «Список / Колонки» поточного
   * розділу. Стоїть над карткою таймерів, поза прокруткою.
   */
  footer?: React.ReactNode;
};

export function NavSidebar({ pathname, isDark, variant = 'docked', width, onNavigate, onClose, footer }: NavSidebarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { tr } = useI18n();
  const { user } = useAuth();
  const { sizeClass, width: windowWidth, height: windowHeight } = useResponsive();
  // RAIL-TIMER: у ландшафті картка таймерів (особливо розгорнута) з'їдала
  // низ сайдбара й накривала нижні пункти. Низ має стелю від висоти вікна й
  // сам прокручується, а список розділів займає решту (flex: 1) і теж
  // прокручується — нижні пункти завжди досяжні.
  const footerMaxHeight = Math.max(120, Math.round(windowHeight * 0.4));
  const mode = useNavSidebarMode(sizeClass, windowWidth);
  const drawer = variant === 'drawer';
  const rail = !drawer && mode === 'rail';
  /** Повний сайдбар стоїть поруч із вмістом (шпилька залита). */
  const pinnedSidebar = !drawer && mode === 'full';
  /** Незакріплений сайдбар розгорнуто поверх вмісту. */
  const [peek, setPeek] = useState(false);
  const overlayOpen = rail && peek;
  const motion = useMotion();
  const ss = useSidebarStrings();
  const expandRef = useRef<React.ElementRef<typeof TouchableOpacity>>(null);

  const closePeek = useCallback(() => {
    setPeek(false);
    // Фокус VoiceOver — назад на кнопку, що відкрила сайдбар.
    requestAnimationFrame(() => {
      const node = expandRef.current;
      if (node) {
        try { AccessibilityInfo.sendAccessibilityEvent(node as never, 'focus'); } catch { /* немає a11y-модуля (тести) */ }
      }
    });
  }, []);

  const go = useCallback((route: string) => {
    router.push(route as never);
    onNavigate?.();
    // Незакріплений сайдбар після переходу згортається — вміст знову видно.
    setPeek(false);
  }, [router, onNavigate]);
  const { activeTimers } = useTimerContext();

  // Закріпили (режим 'full') або змінився клас вікна — розгорнутого поверх
  // сайдбара більше немає.
  useEffect(() => { if (!rail) setPeek(false); }, [rail]);
  useEffect(() => { setPeek(false); }, [sizeClass]);
  // Перехід, зроблений НЕ з сайдбара (кнопка в екрані, сповіщення), теж
  // згортає незакріплений сайдбар.
  useEffect(() => { setPeek(false); }, [pathname]);

  // Esc на вебі (react-native-web) — те саме, що тап поза сайдбаром.
  useEffect(() => {
    if (!overlayOpen || Platform.OS !== 'web' || typeof document === 'undefined') return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closePeek(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [overlayOpen, closePeek]);

  useEffect(() => {
    loadData<SidebarOverrides>(MODE_KEY, {})
      .then(saved => {
        // Те, що людина вже перемкнула до завершення читання, — свіжіше.
        setSidebarOverrides({ ...(saved ?? {}), ...getSidebarOverrides() });
      })
      .catch(e => { if (__DEV__) console.warn('[nav] режим сайдбара не прочитався:', e); });
  }, []);

  const saveMode = useCallback((next: 'full' | 'rail') => {
    const all = setSidebarOverride(sizeClass, next);
    void saveData(MODE_KEY, all).catch(e => {
      if (__DEV__) console.warn('[nav] режим сайдбара не зберігся:', e);
    });
  }, [sizeClass]);

  /** Шпилька: закріпити (поруч із вмістом) / відкріпити (лишається розгорнутим поверх). */
  const togglePin = useCallback(() => {
    if (pinnedSidebar) {
      saveMode('rail');
      setPeek(true);
    } else {
      saveMode('full');
      setPeek(false);
    }
  }, [pinnedSidebar, saveMode]);

  /** Шеврон: рейка → розгорнути поверх; розгорнутий → згорнути в рейку. */
  const toggleRail = useCallback(() => {
    if (rail) {
      if (peek) closePeek();
      else setPeek(true);
      return;
    }
    // Закріплений сайдбар згортається в рейку і відкріплюється.
    saveMode('rail');
    setPeek(false);
  }, [rail, peek, closePeek, saveMode]);

  const { isPinned, setPinned, pinned: pinnedSections } = usePinnedSections();

  // Вимкнені модулі — з акаунта (синхронізований 'ui_preferences'), а не з
  // цього пристрою: користувач вимкнув розділ на телефоні, і на планшеті його
  // теж немає. Дані модуля лишаються — ховається тільки вхід.
  const { disabledModules } = useUiModules();

  // «Адміністрування workspace» — лише адміну, у групі «Особисте» (та сама
  // умова й те саме місце, що на вебі — див. constants/nav.ts).
  const navGroups = useMemo(() => {
    // menuNavGroups — без пунктів-вкладок «Фінансів» (бюджет, підписки,
    // рахунки): вони живуть на екрані Фінансів як вкладки (§2.3).
    const base = menuNavGroups(visibleNavGroups(navGroupsFor(!!user?.isAdmin), disabledModules));
    // Телефон (шухляда) — маніфест як є; планшет — Огляд угорі, Інтеграції в
    // «Ще», закріплені під Оглядом. Вимкнені модулі відфільтровано ВИЩЕ,
    // тож закріплений, але вимкнений розділ не з'являється.
    return drawer ? base : applyPinnedSections(tabletNavGroups(base), pinnedSections);
  }, [user?.isAdmin, disabledModules, drawer, pinnedSections]);

  const [collapsed, setCollapsed] = useState<readonly string[]>(DEFAULT_COLLAPSED_GROUP_IDS);
  // Писати лише після дії людини: інакше перше ж читання записувало б себе ж.
  const collapsedDirty = useRef(false);

  // До першого читання показуємо ДЕФОЛТ, а не «все розгорнуто»: інакше сайдбар
  // на мить розгортався б на повну висоту й осідав — смикання при кожному
  // старті помітніше, ніж група, що з'явилась на кадр пізніше.
  useEffect(() => {
    // Санітизація обов'язкова: у ключі бувало null / об'єкт / рядок, і
    // `.includes` на такому стані кидав TypeError у рендері й на тапі
    // «згорнути» (баг «Ще» на планшеті).
    loadData<unknown>(COLLAPSED_KEY, [...DEFAULT_COLLAPSED_GROUP_IDS])
      .then(raw => {
        // Людина встигла натиснути до кінця читання — її вибір свіжіший.
        if (!collapsedDirty.current) setCollapsed(sanitizeCollapsedGroupIds(raw));
      })
      .catch(e => { if (__DEV__) console.warn('[nav] згорнуті групи не прочитались:', e); });
  }, []);

  // Запис — ефектом, а не з апдейтера setState: апдейтер має бути чистим
  // (StrictMode викликає його двічі).
  useEffect(() => {
    if (!collapsedDirty.current) return;
    void saveData(COLLAPSED_KEY, collapsed).catch(e => {
      if (__DEV__) console.warn('[nav] згорнуті групи не збереглись:', e);
    });
  }, [collapsed]);

  const toggleGroup = useCallback((id: string | undefined) => {
    if (!id) return;
    collapsedDirty.current = true;
    setCollapsed(prev => toggleCollapsedGroupId(prev, id));
  }, []);

  // DS v2.1 (Liquid Glass): сайдбар — скло над mesh (GlassBackdrop + заливка
  // glass.surface + спекулярний обідок праворуч); у шухляді телефона —
  // суцільна surface.card. «Зменшити прозорість» → суцільна surface.card.
  // Активний пункт — тонована заливка + пряма смужка ліворуч (див. activeStyle).
  const t = dsTokens(isDark);
  const g = glassTokens(isDark);
  const reduceTransparency = useReduceTransparency();
  const c = {
    bg:       reduceTransparency ? t.surface.card : g.surface,
    border:   t.border.hairline,
    text:     t.text.primary,
    sub:      t.text.secondary,
    accent:   t.text.primary,
  };
  // Fluent 2 (паритет із вебом app/fluent.css, 2026-12-19): активний пункт —
  // тиха тонована заливка surface.fill (muted ≥ 4.5:1 на ній) + ПРЯМА смужка
  // 3 px ліворуч окремим View з borderRadius 0 (див. activeBar). Без тіні й
  // світіння: тінь/рамка на заокругленому блоці гнеться дугою по радіусу.
  // Акцент модуля — лише колір іконки; кружок під іконкою прозорий (як на вебі).
  const activeStyle = (_accent: GlassAccent) => ({
    backgroundColor: t.surface.fill,
  });
  const activeBar = <View pointerEvents="none" style={[st.activeBar, { backgroundColor: t.action.primary }]} />;
  const activeIcon = (accent: GlassAccent) => g.accent[accent].ink;
  const activeText = (_accent: GlassAccent) => t.text.primary;
  const iconChip = (_accent: GlassAccent, _active: boolean) => ({
    backgroundColor: 'transparent',
  });
  const idleIcon = (accent: GlassAccent) => g.accent[accent].ink;
  // Картка таймерів має власну підкладку — скло subtle, не pill активного пункту.
  const timerCardColors = {
    border: c.border, text: c.text, sub: c.sub, accent: g.accent[moduleAccent.time].ink,
    activeBg: reduceTransparency ? t.surface.subtle : g.surfaceSubtle,
  };
  const glassLayer = reduceTransparency ? null : (
    <>
      <GlassBackdrop />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: c.bg }]} />
      <View pointerEvents="none" style={[st.rimRight, { backgroundColor: isDark ? g.rim : g.rimShade }]} />
    </>
  );

  const closeButton = drawer && onClose ? (
    <TouchableOpacity
      onPress={onClose}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={tr.close}
      hitSlop={4}
      style={st.iconBtn}>
      <IconSymbol name="xmark" size={16} color={c.sub} />
    </TouchableOpacity>
  ) : null;

  // Рейка: шеврон «розгорнути» (поверх вмісту).
  const expandButton = (
    <TouchableOpacity
      ref={expandRef}
      onPress={toggleRail}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={tr.navSidebarExpand}
      accessibilityState={{ expanded: overlayOpen }}
      hitSlop={4}
      style={st.iconBtn}>
      <IconSymbol name="chevron.right" size={16} color={c.sub} />
    </TouchableOpacity>
  );

  // Повний сайдбар (закріплений або поверх): шпилька + шеврон «згорнути».
  const pinControls = drawer ? closeButton : (
    <View style={st.headBtns}>
      <TouchableOpacity
        onPress={togglePin}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={pinnedSidebar ? ss.unpinSidebar : ss.pinSidebar}
        accessibilityHint={ss.pinSidebarHint}
        accessibilityState={{ selected: pinnedSidebar }}
        testID="nav-sidebar-pin"
        style={[st.iconBtn, pinnedSidebar && { backgroundColor: t.surface.subtle }]}>
        <IconSymbol name={pinnedSidebar ? 'pin.fill' : 'pin'} size={16} color={pinnedSidebar ? c.text : c.sub} />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={pinnedSidebar ? toggleRail : closePeek}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={tr.navSidebarCollapse}
        accessibilityState={{ expanded: true }}
        testID="nav-sidebar-collapse"
        style={st.iconBtn}>
        <IconSymbol name="chevron.left" size={16} color={c.sub} />
      </TouchableOpacity>
    </View>
  );

  /** Дії доступності для пункту, який можна закріпити. */
  const pinA11y = (item: NavItem) => {
    if (drawer || !isPinnableNavItem(item)) return null;
    const on = isPinned(item.module);
    return {
      accessibilityActions: [{ name: 'togglePin', label: on ? ss.unpinAction : ss.pinAction }],
      onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => {
        if (e.nativeEvent.actionName === 'togglePin') setPinned(item.module);
      },
      // Утримання пункту — закріпити / відкріпити (швидкий шлях поза налаштуваннями).
      onLongPress: () => setPinned(item.module),
      delayLongPress: 450,
    };
  };

  // ── Повний сайдбар: закріплений (docked), поверх вмісту (overlay) або шухляда ──
  const renderFull = (overlay: boolean) => (
    <View
      style={[
        st.root,
        {
          width: drawer ? (width ?? SIDEBAR_WIDTH) : SIDEBAR_WIDTH,
          backgroundColor: reduceTransparency && !drawer && !overlay ? t.surface.card : 'transparent',
          paddingTop: insets.top + 16,
        },
        (drawer || overlay) && { flex: 1 },
      ]}
      accessibilityRole="menu">
      {drawer || overlay ? null : glassLayer}
      <View style={st.headRow}>
        <Image source={brandMark(isDark)} style={st.headLogo} accessible={false} />
        <Text style={[st.brand, { color: c.text, marginBottom: 0, flex: 1 }]}>Flowi</Text>
        {pinControls}
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        {navGroups.map((group, gi) => {
          const hidden = isGroupCollapsed(group, collapsed);
          // Заголовок групи, яку можна згорнути, — кнопка; решта лишається
          // звичайним підписом, щоб не обіцяти дію, якої немає.
          const collapsible = Boolean(group.id);
          const activeInside = hidden && groupHasActiveItem(group, pathname);
          const title = group.titleKey ? String(tr[group.titleKey] ?? '') : '';
          const pinnedGroup = group.kind === 'pinned';

          return (
            <View
              key={group.id ?? group.kind ?? `g${gi}`}
              style={{ marginBottom: hidden ? 8 : group.kind ? 8 : 16 }}
              accessibilityLabel={pinnedGroup ? ss.pinnedGroup : undefined}>
              {group.titleKey && (
                collapsible ? (
                  <TouchableOpacity
                    onPress={() => toggleGroup(group.id)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: !hidden, selected: activeInside }}
                    style={st.groupHead}>
                    <IconSymbol
                      name={hidden ? 'chevron.right' : 'chevron.down'}
                      size={12}
                      color={activeInside ? c.accent : c.sub}
                    />
                    <Text style={[st.groupTitle, { color: activeInside ? c.accent : c.sub, flex: 1, marginLeft: 4 }]}>
                      {title}
                    </Text>
                    {activeInside && <View style={[st.activeDot, { backgroundColor: c.accent, marginRight: 6 }]} />}
                    {/* Лічильник лише в згорнутому стані: коли пункти видно,
                        він переказував би те, що й так на екрані. */}
                    {hidden && (
                      <Text style={[st.groupCount, { color: c.sub }]}>{group.items.length}</Text>
                    )}
                  </TouchableOpacity>
                ) : (
                  <Text style={[st.groupTitle, { color: c.sub, paddingHorizontal: 10 }]}>
                    {title}
                  </Text>
                )
              )}

              {!hidden && group.items.map(item => {
                const active = isNavItemActive(item, pathname);
                const accent = navItemAccent(item);
                const label = String(tr[item.labelKey] ?? '');
                const row = (
                  <TouchableOpacity
                    key={item.route}
                    onPress={() => go(item.route)}
                    activeOpacity={0.7}
                    accessibilityRole="menuitem"
                    accessibilityState={{ selected: active }}
                    {...pinA11y(item)}
                    style={[st.row, pinnedGroup && { flex: 1 }, active && activeStyle(accent)]}>
                    {active ? activeBar : null}
                    <View style={[st.rowChip, iconChip(accent, active)]}>
                      <IconSymbol name={item.icon} size={16} color={active ? activeIcon(accent) : idleIcon(accent)} />
                    </View>
                    <Text
                      numberOfLines={1}
                      style={[st.label, { color: active ? activeText(accent) : c.text, fontFamily: active ? fontFamily.semibold : fontFamily.medium }]}>
                      {label}
                    </Text>
                    {/* Непрочитані сповіщення — на пункті «Налаштування», звідки
                        ведуть і центр сповіщень, і їхні налаштування (§11). */}
                    {item.route === '/(tabs)/settings' && <NotificationBadge />}
                  </TouchableOpacity>
                );
                if (!pinnedGroup || !item.module) return row;
                // Закріплений розділ: шпилька праворуч — тап відкріплює, і
                // розділ повертається на своє місце в групі.
                const mod = item.module;
                return (
                  <View key={item.route} style={st.pinnedRow}>
                    {row}
                    <TouchableOpacity
                      onPress={() => setPinned(mod, false)}
                      activeOpacity={0.7}
                      accessibilityRole="button"
                      accessibilityLabel={ss.unpinSection(label)}
                      testID={`nav-unpin-${mod}`}
                      style={st.iconBtn}>
                      <IconSymbol name="pin.fill" size={12} color={c.sub} />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      {/* Активні таймери — ПОЗА скролом, притиснуті до низу: зупинити таймер
          мусить бути можна з будь-якого розділу без прокрутки сайдбара.
          Картка сама ховається, коли таймерів немає. */}
      <View style={{ maxHeight: footerMaxHeight, flexShrink: 0 }}>
        <ScrollView
          style={{ flexGrow: 0 }}
          bounces={false}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
          contentContainerStyle={{ paddingBottom: insets.bottom + 12, gap: 12 }}>
          {/* Шухляда: тло малює SidebarDrawer («брудне скло» OverlaySurface). */}
          {footer}
          <ActiveTimersSidebarCard colors={timerCardColors} />
        </ScrollView>
      </View>
    </View>
  );

  // Незакріплений сайдбар, розгорнутий ПОВЕРХ вмісту. Modal, а не абсолютний
  // шар у слоті 76pt: дотики за межами батька на Android не доходять, а тут
  // затемнення ловить будь-який тап поза панеллю.
  const overlay = rail ? (
    <Modal
      visible={overlayOpen}
      transparent
      animationType="none"
      statusBarTranslucent
      supportedOrientations={['portrait', 'portrait-upside-down', 'landscape', 'landscape-left', 'landscape-right']}
      onRequestClose={closePeek}>
      <View style={StyleSheet.absoluteFill}>
        <Animated.View entering={motion.entering(popupFadeIn())} style={StyleSheet.absoluteFill}>
          {/* Легке затемнення без блюру: вміст лишається видно, але ясно, що
              тап сюди — «згорнути». */}
          <OverlayScrim onPress={closePeek} accessibilityLabel={tr.navSidebarCollapse} blur={false} style={st.lightScrim} />
        </Animated.View>
        <Animated.View entering={motion.entering(popupFadeIn())} style={[st.overlayWrap, { width: SIDEBAR_WIDTH }]}>
          <OverlaySurface
            accessibilityViewIsModal
            onAccessibilityEscape={closePeek}
            radius={24}
            testID="nav-sidebar-overlay"
            style={[st.overlayPanel, { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }]}>
            {renderFull(true)}
          </OverlaySurface>
        </Animated.View>
      </View>
    </Modal>
  ) : null;

  if (rail) {
    return (
      <View
        style={[st.root, st.railRoot, { width: Layout.railWidth, backgroundColor: reduceTransparency ? c.bg : 'transparent', paddingTop: insets.top + 16 }]}
        accessibilityRole="menu">
        {glassLayer}
        <Image source={brandMark(isDark)} style={st.railLogo} accessible={false} />
        {expandButton}
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16, alignItems: 'center' }}>
          {navGroups.map((group, gi) => {
            const hidden = isGroupCollapsed(group, collapsed);
            const collapsible = Boolean(group.id);
            // Згорнута група з поточним розділом — крапка на шевроні, щоб було
            // видно, де ви, навіть коли пункт сховано.
            const activeInside = hidden && groupHasActiveItem(group, pathname);
            const groupTitle = group.titleKey ? String(tr[group.titleKey] ?? '') : '';
            return (
              <View key={group.id ?? group.kind ?? `g${gi}`} style={[st.railGroup, gi > 0 && st.railGroupGap]}>
                {collapsible && (
                  <TouchableOpacity
                    onPress={() => toggleGroup(group.id)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={groupTitle}
                    accessibilityState={{ expanded: !hidden, selected: activeInside }}
                    style={st.iconBtn}>
                    <IconSymbol name={hidden ? 'chevron.right' : 'chevron.down'} size={12} color={activeInside ? c.accent : c.sub} />
                    {hidden && <Text style={[st.railCount, { color: activeInside ? c.accent : c.sub }]}>{group.items.length}</Text>}
                    {activeInside && <View style={[st.activeDot, st.railActiveDot, { backgroundColor: c.accent }]} />}
                  </TouchableOpacity>
                )}
                {!hidden && group.items.map(item => {
                  const active = isNavItemActive(item, pathname);
                  const accent = navItemAccent(item);
                  return (
                    <TouchableOpacity
                      key={item.route}
                      onPress={() => go(item.route)}
                      activeOpacity={0.7}
                      accessibilityRole="menuitem"
                      accessibilityLabel={String(tr[item.labelKey] ?? '')}
                      accessibilityState={{ selected: active }}
                      {...pinA11y(item)}
                      style={[st.railItem, active && activeStyle(accent)]}>
                      {active ? activeBar : null}
                      <View style={[st.railChip, active ? null : iconChip(accent, false)]}>
                        <IconSymbol name={item.icon} size={18} color={active ? activeIcon(accent) : idleIcon(accent)} />
                      </View>
                      {item.route === '/(tabs)/settings' && (
                        <NotificationBadge variant="dot" style={st.railBadge} />
                      )}
                      {/* Закріплений розділ у рейці — крихітна шпилька в куті. */}
                      {group.kind === 'pinned' && (
                        <View pointerEvents="none" style={st.railPin}>
                          <IconSymbol name="pin.fill" size={10} color={active ? activeIcon(accent) : c.sub} />
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            );
          })}
        </ScrollView>
        {/* Повна картка таймерів у 76pt не влазить — лишаємо вхід у Трекер
            часу з лічильником, щоб зупинити таймер можна було звідусіль. */}
        {activeTimers.length > 0 && (
          <View style={{ paddingBottom: insets.bottom + 12, alignItems: 'center' }}>
            <TouchableOpacity
              onPress={() => go('/(tabs)/time')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={`${tr.navTime}: ${activeTimers.length}`}
              style={[st.railItem, { backgroundColor: timerCardColors.activeBg }]}>
              <IconSymbol name="timer" size={20} color={c.accent} />
              <Text style={[st.railTimerCount, { color: c.accent }]}>{activeTimers.length}</Text>
            </TouchableOpacity>
          </View>
        )}
        {overlay}
      </View>
    );
  }

  return renderFull(false);
}

const st = StyleSheet.create({
  root:       { paddingHorizontal: 12 },
  // Спекулярний обідок скла на правому краї сайдбара (межа зі вмістом).
  rimRight:   { position: 'absolute', top: 0, bottom: 0, right: 0, width: StyleSheet.hairlineWidth },
  brand:      { fontSize: 20, fontFamily: fontFamily.semibold, paddingHorizontal: 10, marginBottom: 16 },
  // 32 — свідомо менше за 44: це заголовок, а не пункт призначення. Промах по
  // ньому нічого не ламає (розгорнулась зайва група), тож повний тач-таргет
  // тут коштував би рядків, заради яких усе й затівалося.
  groupHead:  { flexDirection: 'row', alignItems: 'center', minHeight: 32, paddingHorizontal: 10, borderRadius: Atlas.radius.small },
  groupTitle: { fontSize: 12, fontFamily: fontFamily.medium, marginBottom: 4 },
  groupCount: { fontSize: 12, fontFamily: fontFamily.medium, marginBottom: 4, fontVariant: ['tabular-nums'] },
  // 44 — мінімальний тач-таргет за HIG; на планшеті промахуються частіше,
  // бо палець тягнеться через увесь екран.
  row:        { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingLeft: 8, paddingRight: 14, borderRadius: radius.control },
  // Omni: тонований кружок акценту модуля навколо іконки пункту.
  rowChip:    { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  railChip:   { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  label:      { fontSize: 14, flex: 1 },
  // ── Рейка ──
  railRoot:   { paddingHorizontal: 0, alignItems: 'center' },
  railLogo:   { width: 34, height: 34, marginBottom: 8 },
  railGroup:  { alignItems: 'center', paddingVertical: 4, gap: 4, alignSelf: 'stretch' },
  railGroupGap: { marginTop: 8 },
  // 44×44 — мінімальний тач-таргет; у рейці підпису немає, тож площа кнопки —
  // єдине, у що цілиться палець.
  iconBtn:    { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.control },
  railItem:   { width: 52, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.control },
  // Пряма смужка активного пункту: окремий View, borderRadius 0, відступ від
  // кутів 8 — не торкається заокруглення рядка.
  activeBar:  { position: 'absolute', left: 0, top: 8, bottom: 8, width: 3, borderRadius: 0 },
  railBadge:  { position: 'absolute', top: 10, right: 12 },
  railCount:  { position: 'absolute', bottom: 4, fontSize: 10, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] },
  // Крапка «поточний розділ усередині» на згорнутому заголовку групи.
  activeDot:  { width: 6, height: 6, borderRadius: 3, marginBottom: 4 },
  railActiveDot: { position: 'absolute', top: 9, right: 9, marginBottom: 0 },
  railTimerCount: { position: 'absolute', bottom: 4, right: 8, fontSize: 10, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] },
  railPin:    { position: 'absolute', top: 5, right: 7 },
  headRow:    { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  headLogo:   { width: 34, height: 34, marginRight: 4 },
  headBtns:   { flexDirection: 'row', alignItems: 'center', marginRight: -8 },
  pinnedRow:  { flexDirection: 'row', alignItems: 'center' },
  // Затемнення під незакріпленим сайдбаром — легше за модальне (вміст видно).
  lightScrim: { opacity: 0.45 },
  overlayWrap: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  overlayPanel: { flex: 1 },
});
