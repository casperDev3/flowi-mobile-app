import { fontFamily, radius } from '@/constants/theme';
/**
 * components/shared/UndoToast.tsx
 *
 * Легкий тост-знизу з кнопкою «Скасувати».
 * Авто-зникнення через 4 с. Поява/зникнення — лише фейд (Animated.timing opacity,
 * Motion.popup), без виїзду знизу; «Зменшити рух» — миттєво.
 *
 * API:
 *   const { show: showUndo, element: undoElement } = useUndoToast(isTab);
 *   showUndo('Завдання виконано', () => { ... });
 *   showUndo('Скопійовано');   // без onUndo — коротке підтвердження без кнопки
 *   // У JSX: <View style={{ flex: 1 }}>{undoElement}</View>
 */

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Animated, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useDSTheme } from '@/components/shared/useDSTheme';
import { Motion } from '@/constants/motion';
import { tabIslandOuterHeight } from '@/constants/nav';
import { useAndroidNavInset } from '@/hooks/use-android-nav-inset';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { useI18n } from '@/store/i18n';

// ─── Висота панелі активних таймерів (спільний інсет) ────────────────────────
//
// Панель активних таймерів (components/time/ActiveTimersBar) стоїть над табами
// абсолютним шаром ПІЗНІШЕ за екран — тост під нею не видно й не натиснути
// «Скасувати» (TASK-DELETE-UNDO). Панель сама повідомляє сюди, яку висоту
// займає, а тост піднімається на неї. Окреме сховище замість читання стору
// таймерів: тост монтується в юніт-тестах без мока AsyncStorage.
const barInsets = new Map<string, number>();
const insetListeners = new Set<() => void>();
let currentInset = 0;

/** Панель (кожен її екземпляр під своїм `id`) повідомляє висоту; 0 — схована. */
export function reportTimersBarInset(id: string, height: number): void {
  if (height > 0) barInsets.set(id, height); else barInsets.delete(id);
  const next = barInsets.size ? Math.max(...barInsets.values()) : 0;
  if (next === currentInset) return;
  currentInset = next;
  insetListeners.forEach(listener => listener());
}

function subscribeInset(listener: () => void): () => void {
  insetListeners.add(listener);
  return () => { insetListeners.delete(listener); };
}
const getInset = () => currentInset;

// ─── Тривалість показу ───────────────────────────────────────────────────────
const TOAST_DURATION_MS = 4000;
/** Тост без «Скасувати» (напр. «Скопійовано») — лише підтвердження, довше не треба. */
const INFO_TOAST_DURATION_MS = 1800;

interface ToastData {
  message: string;
  /** Без onUndo тост лише підтверджує дію — кнопки «Скасувати» немає. */
  onUndo?: () => void;
}

interface UndoToastApi {
  show: (message: string, onUndo?: () => void) => void;
  element: React.ReactElement;
  /**
   * Тост зараз на екрані. Екрани з FAB ховають кнопку, поки він показаний:
   * тост стоїть над таб-баром рівно там, де «+», і кнопка стирчала поверх
   * нього (P2 аудиту 2026-10).
   */
  visible: boolean;
}

/**
 * @param isTab - true якщо екран є вкладкою (таб-бар знизу); false для Stack-скрінів.
 */
export function useUndoToast(isTab = true): UndoToastApi {
  const { tr } = useI18n();
  const { t, isDark } = useDSTheme();
  const reduced = useReduceMotion();
  // Над панеллю активних таймерів, поки вона видима (див. reportTimersBarInset).
  const barInset = useSyncExternalStore(subscribeInset, getInset, getInset);
  const timersBarInset = isTab ? barInset : 0;
  const navInset = useAndroidNavInset();

  const [toastData, setToastData] = useState<ToastData | null>(null);

  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onUndoRef = useRef<(() => void) | null>(null);

  // Очищення при unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const hide = useCallback(() => {
    Animated.timing(opacity, {
      toValue: 0,
      duration: reduced ? 0 : Motion.popup.exit,
      easing: Motion.easing.out,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setToastData(null);
    });
  }, [opacity, reduced]);

  const show = useCallback((message: string, onUndo?: () => void) => {
    // Скидаємо попередній таймер
    if (timerRef.current) clearTimeout(timerRef.current);

    onUndoRef.current = onUndo ?? null;

    // Оновлюємо дані та показуємо анімацію
    setToastData({ message, onUndo });
    // Лише проявлення на місці; «Зменшити рух» — одразу видимий.
    opacity.setValue(reduced ? 1 : 0);
    if (!reduced) {
      Animated.timing(opacity, {
        toValue: 1,
        duration: Motion.popup.enter,
        easing: Motion.easing.out,
        useNativeDriver: true,
      }).start();
    }

    timerRef.current = setTimeout(hide, onUndo ? TOAST_DURATION_MS : INFO_TOAST_DURATION_MS);
  }, [opacity, hide, reduced]);

  const handleUndo = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    onUndoRef.current?.();
    hide();
  }, [hide]);

  // ── Позиція над таб-баром чи над дном Stack-скріну ──
  // Android edge-to-edge: острівець табів займає `64 + 8 + insets.bottom`
  // (constants/nav.ts → tabIslandOuterHeight), Stack-екран малює під панеллю
  // навігації — тож на Android тост піднімаємо на інсет. iOS — без змін.
  const bottom = isTab
    ? (Platform.OS === 'ios' ? 100 : tabIslandOuterHeight(navInset) + 8) + timersBarInset
    : 40 + navInset;

  // DS v2: тост — інвертована pill-плашка (action.primary + text.onAction);
  // «Скасувати» — лайм на чорному, глибока лаванда на світлому.
  const c = {
    bg:     t.action.primary,
    text:   t.text.onAction,
    accent: isDark ? '#6D4CF5' : t.accent.lime,
  };

  const element: React.ReactElement = toastData ? (
    <Animated.View
      style={[st.container, { bottom, opacity }]}
      pointerEvents="box-none"
    >
      <View style={[st.card, { backgroundColor: c.bg }]}>
        <Text style={[st.message, { color: c.text }]} numberOfLines={1}>
          {toastData.message}
        </Text>
        {toastData.onUndo ? (
        <TouchableOpacity
          onPress={handleUndo}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={tr.undo}
        >
          <Text style={[st.undoBtn, { color: c.accent }]}>{tr.undo}</Text>
        </TouchableOpacity>
        ) : null}
      </View>
    </Animated.View>
  ) : <></>;

  return { show, element, visible: toastData !== null };
}

const st = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 9999,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.pill,
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 12,
    shadowColor: '#111113',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  },
  message: {
    fontSize: 14,
    fontFamily: fontFamily.medium,
    flex: 1,
    marginRight: 12,
  },
  undoBtn: {
    fontSize: 14,
    fontFamily: fontFamily.semibold,
  },
});
