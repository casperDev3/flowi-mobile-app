import { useAndroidBottomPad } from '@/hooks/use-android-nav-inset';
import { Atlas } from '@/constants/atlas';
import React, { useContext, useEffect, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { CommentsSection } from '@/components/shared/CommentsSection';
import { LinkedNotesSection } from '@/components/notes/LinkedNotesSection';
import { requestNoteCapture } from '@/store/note-capture';
import { IconSymbol } from '@/components/ui/icon-symbol';
import * as SafeArea from 'react-native-safe-area-context';
import { useSheetSurface } from '@/hooks/use-content-width';
import { useResponsive } from '@/hooks/use-responsive';
import { fontFamily } from '@/constants/theme';
import { dsTheme as dsTokens, glassOf, glassRimFor, glassRim } from '@/components/shared/dsTheme';
import { OverlayMaterial } from '@/components/ds/OverlayMaterial';
import { TimeSlotPicker } from '@/components/shared/TimeSlotPicker';
import { MEETING_DURATION_PRESETS } from '@/utils/meetingReschedule';
import { ClientChips } from '@/components/clients/ClientChips';
import { projectClientId, type Client } from '@/utils/clients';
import { formatDurationShort } from '@/utils/uiLang';

// ─── Exported types ────────────────────────────────────────────────────────────

export type RecurrenceFreq = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface RecurrenceRule {
  freq: RecurrenceFreq;
  interval: number;
  daysOfWeek?: number[]; // 0=Mon … 6=Sun (for weekly)
  until?: string;        // YYYY-MM-DD
}

export interface MeetingFormData {
  id?: string;
  title: string;
  date: string;          // YYYY-MM-DD
  time: string;          // HH:MM
  durationMinutes: number;
  location?: string;
  link?: string;
  notes?: string;
  color: string;
  recurrence?: RecurrenceRule;
  /**
   * Проєкт зустрічі (CONTRACT §C.1): один на всю серію повторів. Відсутній —
   * без проєкту. Невідомий id форма НЕ викидає: показує «Без проєкту», але
   * повертає id як був, поки людина сама не обере інше.
   */
  projectId?: string;
  /**
   * Клієнт (utils/clients.ts) — лише для зустрічі БЕЗ проєкту. Зустріч
   * проєкту бере клієнта з проєкту: у потоці проєкту сервер власного
   * clientId зустрічі не зберігає, тож форма його тоді й не повертає.
   */
  clientId?: string;
}

/** Мінімум проєкту для вибору в формі зустрічі. */
export interface MeetingFormProject {
  id: string;
  name: string;
  color: string;
  archivedAt?: string;
  /** Клієнт проєкту — підставляється в поле «Клієнт», коли обрано проєкт. */
  clientId?: string | null;
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const MEETING_COLORS = ['#6366F1', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
// Чипи тривалості: 30 хв / 1 год / 1.5 год / 2 год + «Своя» (поле хвилин).
const DUR_PRESETS: readonly number[] = MEETING_DURATION_PRESETS;
const durChipLabel = (d: number, isUk: boolean) =>
  d < 60 ? `${d}${isUk ? 'хв' : 'm'}` : `${String(d / 60).replace('.', isUk ? ',' : '.')}${isUk ? 'год' : 'h'}`;
const WD_SHORT_UK = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const WD_SHORT_EN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS_UK = ['Січень','Лютий','Березень','Квітень','Травень','Червень','Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'];
const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Безпечна зона без вимоги провайдера: форма рендериться і в юніт-тестах без
 * SafeAreaProvider, і з моками, що дають лише useSafeAreaInsets. Вибір — один
 * раз на рівні модуля, тож порядок хуків між рендерами сталий.
 */
const ZERO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };
const useSheetInsets: () => { top: number } = SafeArea.SafeAreaInsetsContext
  ? () => useContext(SafeArea.SafeAreaInsetsContext) ?? ZERO_INSETS
  : typeof SafeArea.useSafeAreaInsets === 'function' ? SafeArea.useSafeAreaInsets : () => ZERO_INSETS;

function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Час нової зустрічі за замовчуванням — наступна кругла година (не пізніше
 * 23:00). Порожній час зберігав зустріч на 00:00, далеко за видимим вікном
 * дня (NAT-IPAD-CAL-05). «Без часу» людина й далі може обрати явно.
 */
function nextRoundHour(now: Date = new Date()): string {
  const h = Math.min(now.getHours() + 1, 23);
  return `${String(h).padStart(2, '0')}:00`;
}

// ─── Internal CalendarGrid ────────────────────────────────────────────────────

interface CalGridProps {
  year: number; month: number; markedDays: Set<string>; selectedDate: string | null;
  onPrevMonth: () => void; onNextMonth: () => void;
  onSelectDay: (d: Date) => void;
  accent: string; border: string; sub: string; text: string;
  lang: string;
}

/** Місячна сітка вибору дня. Експортована для «Перенести → Інша дата…». */
export function CalGrid({ year, month, markedDays, selectedDate, onPrevMonth, onNextMonth, onSelectDay, accent, border, sub, text, lang }: CalGridProps) {
  // DS v2: вибраний день — коло action.primary, сьогодні — обвідка text.primary.
  // Схема — за кольором тексту з палітри батька (порівняння з токеном text.primary світлої теми).
  const t = dsTokens(text !== dsTokens(false).text.primary);
  const selBg = t.action.primary;
  const selFg = t.text.onAction;
  const todayStr = toDateStr(new Date());
  const fd = (() => { const d = new Date(year, month, 1).getDay(); return d === 0 ? 6 : d - 1; })();
  const dim = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < fd; i++) cells.push(null);
  for (let i = 1; i <= dim; i++) cells.push(i);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const months = lang === "uk" ? MONTHS_UK : MONTHS_EN;
  const wdShort = lang === "uk" ? WD_SHORT_UK : WD_SHORT_EN;

  return (
    <View style={{ borderRadius: Atlas.radius.large, padding: 12, backgroundColor: border + '00' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <TouchableOpacity onPress={onPrevMonth} style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}>
          <IconSymbol name="chevron.left" size={18} color={sub} />
        </TouchableOpacity>
        <Text style={{ flex: 1, textAlign: 'center', color: text, fontSize: 15, fontFamily: fontFamily.semibold }}>
          {months[month]} {year}
        </Text>
        <TouchableOpacity onPress={onNextMonth} style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}>
          <IconSymbol name="chevron.right" size={18} color={sub} />
        </TouchableOpacity>
      </View>
      <View style={{ flexDirection: "row", marginBottom: 4 }}>
        {wdShort.map((d) => (
          <Text key={d} style={{ flex: 1, textAlign: 'center', color: sub, fontSize: 11, fontFamily: fontFamily.semibold }}>
            {d}
          </Text>
        ))}
      </View>
      {weeks.map((week, wi) => (
        <View key={wi} style={{ flexDirection: 'row', marginBottom: 2 }}>
          {week.map((day, di) => {
            if (!day) return <View key={di} style={{ flex: 1 }} />;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isToday = dateStr === todayStr;
            const isSel = selectedDate === dateStr;
            const hasMark = markedDays.has(dateStr);
            return (
              <TouchableOpacity key={di} onPress={() => onSelectDay(new Date(dateStr + 'T00:00'))}
                style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}>
                <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: isSel ? selBg : 'transparent',
                  borderWidth: !isSel && isToday ? 1.5 : 0, borderColor: text }}>
                  <Text style={{ color: isSel ? selFg : text, fontSize: 13, fontVariant: ['tabular-nums'], fontFamily: isToday || isSel ? fontFamily.semibold : fontFamily.regular }}>
                    {day}
                  </Text>
                </View>
                {hasMark && !isSel && <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: accent, marginTop: 1 }} />}
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

// ─── MeetingFormSheet ─────────────────────────────────────────────────────────

interface Props {
  visible: boolean;
  initial?: MeetingFormData | null;
  presetDate?: string;
  onClose: () => void;
  onSave: (m: MeetingFormData) => void;
  onDelete?: () => void;
  isDark: boolean;
  lang: string;
  tr: any;
  markedDays?: Set<string>;
  /** Проєкти для поля «Проєкт». Без пропа (чи порожній список) поля немає. */
  projects?: readonly MeetingFormProject[];
  /** Проєкт, обраний наперед для НОВОЇ зустрічі (створення з деталі проєкту). */
  presetProjectId?: string;
  /**
   * Коментарі (contract §4.4) — лише для НАРАДИ, що вже збережена і належить
   * проєкту (`initial.id` і `initial.projectId` обидва є): нову, ще не
   * створену нараду коментувати нічим, а особиста нарада (без проєкту)
   * коментарів не має — колекція `comments` існує лише в потоці проєкту.
   */
  currentUserId?: string | null;
  /** Моя роль у проєкті наради — контракт §4.1: власник видаляє чужі коментарі. */
  isProjectOwner?: boolean;
  /** Клієнти для поля «Клієнт». Без пропа (чи порожній список) поля немає. */
  clients?: readonly Client[];
}

const NO_PROJECTS: readonly MeetingFormProject[] = [];
const NO_CLIENTS: readonly Client[] = [];

export function MeetingFormSheet({
  visible, initial, presetDate, onClose, onSave, onDelete,
  isDark, lang, tr, markedDays = new Set(), projects = NO_PROJECTS, presetProjectId,
  currentUserId = null, isProjectOwner = false, clients = NO_CLIENTS,
}: Props) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isUk = lang === "uk";
  const sheetSurface = useSheetSurface();
  const insets = useSheetInsets();
  const { isWide } = useResponsive();
  const androidSheetPad = useAndroidBottomPad();

  // DS v2: аркуш — surface.elevated, поля й чипи — surface.subtle без рамок,
  // вибраний чип — action.primary. Колір зустрічі (fColor) — лише як мітка.
  const t = dsTokens(isDark);
  const c = {
    border: t.border.hairline,
    dim:    glassOf(t).surfaceSubtle,
    text:   t.text.primary,
    sub:    t.text.secondary,
    sheet:  glassOf(t).sheet,
  };

  // ── Form state ──────────────────────────────────────────────────────────────
  const [fTitle, setFTitle] = useState("");
  const [fDate, setFDate] = useState("");
  const [fTime, setFTime] = useState("");
  const [fDuration, setFDuration] = useState(60);
  const [fDurationText, setFDurationText] = useState("60");
  const [fLocation, setFLocation] = useState("");
  const [fLink, setFLink] = useState("");
  const [fNotes, setFNotes] = useState("");
  const [fColor, setFColor] = useState(MEETING_COLORS[0]);
  const [fProjectId, setFProjectId] = useState<string | undefined>(undefined);
  const [fClientId, setFClientId] = useState<string | undefined>(undefined);
  const [showCal, setShowCal] = useState(false);
  const [showTimes, setShowTimes] = useState(false);
  const [customDur, setCustomDur] = useState(false);
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  // ── Recurrence state ────────────────────────────────────────────────────────
  const [fRepeat, setFRepeat] = useState(false);
  const [fRepeatFreq, setFRepeatFreq] = useState<RecurrenceFreq>('weekly');
  const [fRepeatInterval, setFRepeatInterval] = useState(1);
  const [fRepeatDays, setFRepeatDays] = useState<number[]>([]);
  const [fRepeatEndType, setFRepeatEndType] = useState<'never' | 'until'>('never');
  const [fRepeatUntil, setFRepeatUntil] = useState("");
  const [showRepeatUntilCal, setShowRepeatUntilCal] = useState(false);
  const [repeatUntilCalYear, setRepeatUntilCalYear] = useState(today.getFullYear());
  const [repeatUntilCalMonth, setRepeatUntilCalMonth] = useState(today.getMonth());

  // Reset form whenever the sheet opens or `initial` changes
  useEffect(() => {
    if (!visible) return;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const m = initial;
    setShowTimes(false);
    setCustomDur(!!m && !DUR_PRESETS.includes(m.durationMinutes));
    if (m) {
      setFTitle(m.title); setFDate(m.date); setFTime(m.time || (m.id ? '' : nextRoundHour()));
      setFDuration(m.durationMinutes); setFDurationText(String(m.durationMinutes));
      setFLocation(m.location ?? ''); setFLink(m.link ?? '');
      setFNotes(m.notes ?? ''); setFColor(m.color); setShowCal(false);
      setFProjectId(m.projectId || undefined);
      setFClientId(m.clientId || undefined);
      const d = new Date(m.date + 'T00:00');
      setCalYear(d.getFullYear()); setCalMonth(d.getMonth());
      const rule = m.recurrence;
      setFRepeat(!!rule);
      setFRepeatFreq(rule?.freq ?? 'weekly');
      setFRepeatInterval(rule?.interval ?? 1);
      setFRepeatDays(rule?.daysOfWeek ?? []);
      setFRepeatEndType(rule?.until ? 'until' : 'never');
      setFRepeatUntil(rule?.until ?? '');
      setShowRepeatUntilCal(false);
      const untilD = rule?.until ? new Date(rule.until + 'T00:00') : today;
      setRepeatUntilCalYear(untilD.getFullYear()); setRepeatUntilCalMonth(untilD.getMonth());
    } else {
      const defaultDate = presetDate ?? toDateStr(today);
      setFTitle(''); setFDate(defaultDate); setFTime(nextRoundHour());
      setFDuration(60); setFDurationText('60');
      setFLocation(''); setFLink(''); setFNotes('');
      setFColor(MEETING_COLORS[0]); setShowCal(false);
      setFProjectId(presetProjectId || undefined);
      setFClientId(undefined);
      const d = presetDate ? new Date(presetDate + 'T00:00') : today;
      setCalYear(d.getFullYear()); setCalMonth(d.getMonth());
      setFRepeat(false); setFRepeatFreq('weekly'); setFRepeatInterval(1); setFRepeatDays([]);
      setFRepeatEndType('never'); setFRepeatUntil(''); setShowRepeatUntilCal(false);
      setRepeatUntilCalYear(today.getFullYear()); setRepeatUntilCalMonth(today.getMonth());
    }
  }, [visible, initial, presetDate, presetProjectId]);

  const handleSave = () => {
    if (!fTitle.trim() || !fDate) return;
    const recurrence: RecurrenceRule | undefined = fRepeat ? {
      freq: fRepeatFreq,
      interval: fRepeatInterval > 0 ? fRepeatInterval : 1,
      daysOfWeek: fRepeatFreq === 'weekly' && fRepeatDays.length > 0 ? fRepeatDays : undefined,
      until: fRepeatEndType === 'until' && fRepeatUntil ? fRepeatUntil : undefined,
    } : undefined;
    onSave({
      id: initial?.id,
      title: fTitle.trim(), date: fDate, time: fTime,
      durationMinutes: fDuration,
      location: fLocation.trim() || undefined,
      link: fLink.trim() || undefined,
      notes: fNotes.trim() || undefined,
      color: fColor, recurrence,
      projectId: fProjectId,
      clientId: fProjectId ? undefined : fClientId,
    });
  };

  const FREQ_LABELS: Record<RecurrenceFreq, string> = isUk
    ? { daily: 'Щодня', weekly: 'Щотижня', monthly: 'Щомісяця', yearly: 'Щороку' }
    : { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly' };

  const intervalUnit = (n: number): string => {
    if (!isUk) return fRepeatFreq === 'daily' ? 'd.' : fRepeatFreq === 'weekly' ? 'wk.' : fRepeatFreq === 'monthly' ? 'mo.' : 'yr.';
    if (fRepeatFreq === 'daily')   return n === 1 ? 'день' : 'дн.';
    if (fRepeatFreq === 'weekly')  return n === 1 ? 'тиждень' : 'тиж.';
    if (fRepeatFreq === 'monthly') return n === 1 ? 'місяць' : 'міс.';
    return 'рік';
  };

  const wdShort = isUk ? WD_SHORT_UK : WD_SHORT_EN;
  // Живі проєкти + поточний, навіть якщо його заархівували: інакше підпис
  // уже призначеного проєкту зник би з форми.
  const projectOptions = projects.filter(p => !p.archivedAt || p.id === fProjectId);
  const knownProject = fProjectId ? projects.some(p => p.id === fProjectId) : false;
  const projectLabel: string = tr?.project ?? (isUk ? 'Проєкт' : 'Project');
  const noProjectLabel: string = tr?.noProject ?? (isUk ? 'Без проєкту' : 'No project');
  const canSave = fTitle.trim().length > 0 && fDate.length > 0;

  // Чи людина вже щось змінила в наявній зустрічі (повторення не рахуємо —
  // його правлять окремо й рідко). Потрібне «+ Нотатка»: форму доводиться
  // закрити, і правки не мають пропасти мовчки.
  const isDirty = !!initial && (
    fTitle.trim() !== initial.title.trim() || fDate !== initial.date || fTime !== initial.time
    || fDuration !== initial.durationMinutes || fLocation.trim() !== (initial.location ?? '').trim()
    || fLink.trim() !== (initial.link ?? '').trim() || fNotes.trim() !== (initial.notes ?? '').trim()
    || fColor !== initial.color || (fProjectId ?? '') !== (initial.projectId ?? '')
    || (fProjectId ? '' : fClientId ?? '') !== (initial.projectId ? '' : initial.clientId ?? ''));

  /**
   * «+ Нотатка» з форми: друга модалка поверх цієї на iOS не показується
   * надійно, тож форма закривається (зі збереженням, якщо її правили), а
   * міні-аркуш відкриває корінь (GlobalNoteCapture) уже після анімації.
   */
  const leaveForNote = () => {
    if (isDirty && canSave) handleSave();
    else onClose();
  };
  const addLinkedNote = (meetingId: string) => {
    leaveForNote();
    setTimeout(() => { requestNoteCapture({ meetingId }); }, 450);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        {/* Відступ зверху — безпечна зона: аркуш не заїжджає під статус-бар
            (statusBarTranslucent). На iPad — form sheet ~600pt по центру. */}
        <Pressable accessible={false} style={[s.overlay, { backgroundColor: t.surface.overlay, paddingTop: insets.top + 8 }]} onPress={onClose}>
          <Pressable onPress={e => e.stopPropagation()} style={[s.wrapper, isWide ? s.wrapperWide : null, androidSheetPad]} accessible={false} accessibilityViewIsModal importantForAccessibility="yes">
            <View
              style={[s.sheet, sheetSurface, { backgroundColor: c.sheet, ...glassRimFor(c.sheet, 'strong') }]}>
              {/* Layout System v2.4: «брудне скло» — блюр + зерно під заливкою. */}
              <OverlayMaterial isDark={isDark} />
              {/* bounces тут був false — на обрізаному аркуші це остаточно
                  вбивало будь-який натяк на те, що вміст можна прогорнути. */}
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                {/* Handle + close */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4, marginTop: -8 }}>
                  <View style={{ flex: 1 }} />
                  <View style={{ width: 32, height: 3.5, borderRadius: 2, backgroundColor: c.border }} />
                  <View style={{ flex: 1, alignItems: 'flex-end' }}>
                    <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel={tr?.close ?? (isUk ? 'Закрити' : 'Close')}
                      style={s.closeBtn}>
                      <IconSymbol name="xmark" size={16} color={c.sub} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Preview strip */}
                <View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: Atlas.radius.large, backgroundColor: fColor + '12',
                  paddingVertical: 12, paddingHorizontal: 12, marginBottom: 12, gap: 8 }}>
                  <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
                    {MEETING_COLORS.map(col => (
                      <TouchableOpacity key={col} onPress={() => setFColor(col)}
                        style={{ width: col === fColor ? 20 : 14, height: col === fColor ? 20 : 14, borderRadius: Atlas.radius.medium, backgroundColor: col,
                          borderWidth: col === fColor ? 2 : 0, borderColor: c.text }} />
                    ))}
                  </View>
                  <View style={{ width: 1, height: 20, backgroundColor: fColor + '30' }} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: fTitle.trim() ? c.text : c.sub, fontSize: 13, fontFamily: fontFamily.semibold }} numberOfLines={1}>
                      {fTitle.trim() || (isUk ? 'Назва зустрічі' : 'Meeting title')}
                    </Text>
                    <Text style={{ color: c.sub, fontSize: 11, marginTop: 1 }} numberOfLines={1}>
                      {[
                        fDate ? new Date(fDate + 'T00:00').toLocaleDateString(isUk ? 'uk-UA' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' }) : null,
                        fTime || null,
                        formatDurationShort(fDuration, isUk ? 'uk' : 'en'),
                        fLocation || null,
                        fRepeat ? '↻' : null,
                      ].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                </View>

                {/* Title */}
                <Text style={{ color: c.sub, marginBottom: 6 }}>
                  {isUk ? "Назва зустрічі" : "Meeting title"}{" "}
                  <Text style={{ color: t.status.danger }}>*</Text>
                </Text>
                <TextInput
                  placeholder={isUk ? 'Назва зустрічі' : 'Meeting title'}
                  placeholderTextColor={t.text.muted}
                  value={fTitle} onChangeText={setFTitle} autoFocus={!initial?.id}
                  style={[s.inp, { color: c.text, backgroundColor: c.dim, borderColor: 'transparent', marginBottom: 8 }]}
                />

                {/* Date + Time */}
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
                  <TouchableOpacity onPress={() => { Keyboard.dismiss(); setShowTimes(false); setShowCal(v => !v); }} style={{ flex: 1 }}>
                    <View style={[s.pill, { borderColor: fDate ? fColor + '55' : c.border, backgroundColor: fDate ? fColor + '10' : c.dim }]}>
                      <IconSymbol name="calendar" size={16} color={fDate ? fColor : c.sub} />
                      <Text style={{ color: fDate ? fColor : c.sub, fontSize: 13, fontFamily: fontFamily.semibold, marginLeft: 8, flex: 1 }} numberOfLines={1}>
                        {fDate ? new Date(fDate + 'T00:00').toLocaleDateString(isUk ? 'uk-UA' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' }) : (isUk ? 'Дата' : 'Date')}
                      </Text>
                      <IconSymbol name={showCal ? 'chevron.up' : 'chevron.down'} size={12} color={c.sub} />
                    </View>
                  </TouchableOpacity>
                  {/* Час — слоти по 30 хв замість набору з клавіатури. */}
                  <TouchableOpacity
                    testID="meeting-form-time"
                    onPress={() => { Keyboard.dismiss(); setShowCal(false); setShowTimes(v => !v); }}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: showTimes }}
                    accessibilityLabel={`${tr?.mtgTime ?? (isUk ? 'Час' : 'Time')}: ${fTime || (tr?.mtgNoTime ?? (isUk ? 'Без часу' : 'No time'))}`}
                    style={[s.pill, { minWidth: 128, paddingHorizontal: 14, borderColor: c.border, backgroundColor: fTime ? fColor + '10' : c.dim }]}>
                    <IconSymbol name="clock" size={16} color={fTime ? fColor : c.sub} />
                    <Text style={{ color: fTime ? fColor : c.sub, fontSize: 13, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'], marginLeft: 8, marginRight: 6 }} numberOfLines={1}>
                      {fTime || '--:--'}
                    </Text>
                    <IconSymbol name={showTimes ? 'chevron.up' : 'chevron.down'} size={12} color={c.sub} />
                  </TouchableOpacity>
                </View>

                {showTimes && (
                  <View style={{ marginBottom: 8 }}>
                    <TimeSlotPicker
                      testID="meeting-form-slots"
                      value={fTime}
                      onChange={v => { setFTime(v); setShowTimes(false); }}
                      isDark={isDark}
                      noTimeLabel={tr?.mtgNoTime ?? (isUk ? 'Без часу' : 'No time')}
                    />
                  </View>
                )}

                {showCal && (
                  <View style={{ marginBottom: 8 }}>
                    <CalGrid
                      year={calYear} month={calMonth} markedDays={markedDays}
                      selectedDate={fDate}
                      onPrevMonth={() => { if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); } else setCalMonth(m => m - 1); }}
                      onNextMonth={() => { if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); } else setCalMonth(m => m + 1); }}
                      onSelectDay={d => { setFDate(toDateStr(d)); setShowCal(false); }}
                      accent={fColor} border={c.border} sub={c.sub} text={c.text} lang={lang}
                    />
                  </View>
                )}

                {/* Duration */}
                <View style={{ marginBottom: 8 }}>
                  <View style={{ flexDirection: 'row', gap: 4, marginBottom: 4 }}>
                    {DUR_PRESETS.map(d => {
                      const on = !customDur && fDuration === d;
                      return (
                        <TouchableOpacity key={d} onPress={() => { setCustomDur(false); setFDuration(d); setFDurationText(String(d)); }} style={{ flex: 1 }}
                          accessibilityRole="button" accessibilityState={{ selected: on }}
                          accessibilityLabel={`${tr?.mtgDuration ?? (isUk ? 'Тривалість' : 'Duration')}: ${durChipLabel(d, isUk)}`}>
                          <View style={{ minHeight: 36, justifyContent: 'center', alignItems: 'center', borderRadius: Atlas.radius.medium,
                            backgroundColor: on ? t.action.primary : c.dim }}>
                            <Text style={{ color: on ? t.text.onAction : c.sub, fontSize: 12, fontFamily: fontFamily.semibold }}>
                              {durChipLabel(d, isUk)}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                    <TouchableOpacity testID="meeting-form-duration-custom" onPress={() => setCustomDur(true)} style={{ flex: 1 }}
                      accessibilityRole="button" accessibilityState={{ selected: customDur }}
                      accessibilityLabel={`${tr?.mtgDuration ?? (isUk ? 'Тривалість' : 'Duration')}: ${tr?.mtgDurationCustom ?? (isUk ? 'Своя' : 'Custom')}`}>
                      <View style={{ minHeight: 36, justifyContent: 'center', alignItems: 'center', borderRadius: Atlas.radius.medium,
                        backgroundColor: customDur ? t.action.primary : c.dim }}>
                        <Text style={{ color: customDur ? t.text.onAction : c.sub, fontSize: 12, fontFamily: fontFamily.semibold }}>
                          {tr?.mtgDurationCustom ?? (isUk ? 'Своя' : 'Custom')}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                  {customDur && <View style={[s.pill, { borderColor: fColor + '55', backgroundColor: fColor + '10' }]}>
                    <IconSymbol name="timer" size={16} color={fColor} />
                    <TextInput
                      placeholder={isUk ? 'Своя тривалість' : 'Custom'} placeholderTextColor={t.text.muted}
                      value={fDurationText}
                      onChangeText={v => {
                        const clean = v.replace(/[^0-9]/g, '');
                        setFDurationText(clean);
                        const n = parseInt(clean, 10);
                        if (!isNaN(n) && n > 0) setFDuration(n);
                      }}
                      keyboardType="number-pad"
                      style={{ color: fColor, fontSize: 13, fontFamily: fontFamily.semibold, marginLeft: 8, flex: 1, padding: 0 }}
                    />
                    <Text style={{ color: c.sub, fontSize: 12, fontFamily: fontFamily.semibold }}>
                      {isUk ? "хв" : "min"}
                    </Text>
                  </View>}
                </View>

                {/* Details: location / link / notes */}
                <View style={{ borderRadius: Atlas.radius.large, overflow: 'hidden', marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12, backgroundColor: c.dim, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.border }}>
                    <IconSymbol name="mappin" size={16} color={fLocation ? fColor : c.sub} />
                    <TextInput placeholder={isUk ? 'Місце' : 'Location'} placeholderTextColor={t.text.muted} value={fLocation} onChangeText={setFLocation}
                      style={{ color: c.text, fontSize: 13, marginLeft: 8, flex: 1, padding: 0 }} />
                    {!!fLocation && (
                      <TouchableOpacity onPress={() => setFLocation('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <IconSymbol name="xmark.circle.fill" size={14} color={c.sub} />
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12, backgroundColor: c.dim, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.border }}>
                    <IconSymbol name="link" size={16} color={fLink ? fColor : c.sub} />
                    <TextInput placeholder="Zoom / Meet" placeholderTextColor={t.text.muted} value={fLink} onChangeText={setFLink}
                      keyboardType="url" autoCapitalize="none"
                      style={{ color: c.text, fontSize: 13, marginLeft: 8, flex: 1, padding: 0 }} />
                    {!!fLink && (
                      <TouchableOpacity onPress={() => setFLink('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <IconSymbol name="xmark.circle.fill" size={14} color={c.sub} />
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 12, paddingVertical: 12, backgroundColor: c.dim }}>
                    <IconSymbol name="note.text" size={16} color={fNotes ? fColor : c.sub} style={{ marginTop: 1 }} />
                    <TextInput placeholder={isUk ? 'Нотатки' : 'Notes'} placeholderTextColor={t.text.muted} value={fNotes} onChangeText={setFNotes}
                      multiline textAlignVertical="top"
                      style={{ color: c.text, fontSize: 13, marginLeft: 8, flex: 1, padding: 0, maxHeight: 60 }} />
                  </View>
                </View>

                {/* Повʼязані нотатки — лише в наявної зустрічі (нова ще не має id). */}
                {initial?.id ? (
                  <View style={{ marginTop: -8, marginBottom: 10 }}>
                    <LinkedNotesSection
                      target={{ meetingId: initial.id }}
                      isDark={isDark}
                      colors={c}
                      beforeOpen={leaveForNote}
                      onAdd={() => addLinkedNote(initial.id!)}
                    />
                  </View>
                ) : null}

                {/* Project — чипи, а не PickerField: форма сама є модалкою, і
                    друга модалка поверх неї на iOS не показується надійно. */}
                {projectOptions.length > 0 && (
                  <View style={{ marginBottom: 12 }}>
                    <Text style={{ color: c.sub, fontSize: 12, fontFamily: fontFamily.medium, marginBottom: 8 }}>
                      {projectLabel}
                    </Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                      <View style={{ flexDirection: "row", gap: 6 }}>
                        {[{ id: undefined as string | undefined, name: noProjectLabel, color: c.sub }, ...projectOptions].map((p) => {
                          const on = p.id ? p.id === fProjectId : !knownProject;
                          return (
                            <TouchableOpacity
                              key={p.id ?? '__none'}
                              onPress={() => setFProjectId(p.id)}
                              accessibilityRole="button"
                              accessibilityState={{ selected: on }}
                              accessibilityLabel={`${projectLabel}: ${p.name}`}
                              style={[s.chip, { borderColor: on ? (p.id ? p.color : fColor) : c.border, backgroundColor: on ? (p.id ? p.color : fColor) + '18' : c.dim }]}>
                              {p.id ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: p.color }} /> : null}
                              <Text numberOfLines={1} style={{ color: on ? c.text : c.sub, fontSize: 12, fontFamily: fontFamily.semibold, maxWidth: 160 }}>
                                {p.name}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </ScrollView>
                  </View>
                )}

                {/* Клієнт: без проєкту — вибір; з проєктом — клієнт проєкту, без вибору. */}
                {clients.length > 0 && (
                  <View style={{ marginBottom: 12 }}>
                    <ClientChips
                      clients={clients}
                      value={fClientId}
                      onChange={id => setFClientId(id ?? undefined)}
                      isDark={isDark}
                      lockedId={fProjectId ? (projectClientId(projects, fProjectId) ?? null) : undefined}
                      hint={fProjectId ? tr?.clientsUi?.fromProject : undefined}
                      testID="meeting-form-client"
                    />
                  </View>
                )}

                {/* Recurrence toggle */}
                <TouchableOpacity onPress={() => setFRepeat(v => !v)}
                  style={[s.pill, { backgroundColor: c.dim, marginBottom: 12 }]}>
                  <IconSymbol name="repeat" size={16} color={fRepeat ? c.text : c.sub} />
                  <Text style={{ color: fRepeat ? c.text : c.sub, fontSize: 13, fontFamily: fontFamily.semibold, marginLeft: 6, flex: 1 }}>
                    {isUk ? 'Повторювати' : 'Repeat'}
                  </Text>
                  <View style={{ width: 36, height: 22, borderRadius: 11, backgroundColor: fRepeat ? t.status.success : c.border, justifyContent: 'center', paddingHorizontal: 2 }}>
                    <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff', alignSelf: fRepeat ? 'flex-end' : 'flex-start' }} />
                  </View>
                </TouchableOpacity>

                {fRepeat && (
                  <View style={{ borderRadius: Atlas.radius.large, backgroundColor: c.dim, padding: 16, marginBottom: 12 }}>
                    {/* Frequency chips */}
                    <View style={{ flexDirection: 'row', gap: 4, marginBottom: 12 }}>
                      {(Object.keys(FREQ_LABELS) as RecurrenceFreq[]).map(
                        (f) => {
                          const on = fRepeatFreq === f;
                          return (
                            <TouchableOpacity key={f} onPress={() => { setFRepeatFreq(f); if (f !== 'weekly') setFRepeatDays([]); }}
                            style={{ flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 9,
                              backgroundColor: on ? t.action.primary : c.dim }}>
                              <Text style={{ color: on ? t.text.onAction : c.sub, fontSize: 11, fontFamily: fontFamily.semibold }}>
                                {FREQ_LABELS[f]}
                              </Text>
                            </TouchableOpacity>
                          );
                        },
                      )}
                    </View>

                    {/* Interval stepper */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                      <Text style={{ color: c.sub, fontSize: 12, fontFamily: fontFamily.semibold }}>
                        {isUk ? "Кожні" : "Every"}
                      </Text>
                      <TouchableOpacity onPress={() => setFRepeatInterval(i => Math.max(1, i - 1))}
                        style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.dim, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: c.text, fontSize: 16, fontFamily: fontFamily.semibold, lineHeight: 20 }}>−</Text>
                      </TouchableOpacity>
                      <Text style={{ color: fColor, fontSize: 16, fontFamily: fontFamily.semibold, minWidth: 24, textAlign: 'center' }}>
                        {fRepeatInterval}
                      </Text>
                      <TouchableOpacity onPress={() => setFRepeatInterval(i => Math.min(99, i + 1))}
                        style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.dim, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: c.text, fontSize: 16, fontFamily: fontFamily.semibold, lineHeight: 20 }}>+</Text>
                      </TouchableOpacity>
                      <Text style={{ color: c.sub, fontSize: 12, fontFamily: fontFamily.semibold }}>
                        {intervalUnit(fRepeatInterval)}
                      </Text>
                    </View>

                    {/* Days of week (weekly only) */}
                    {fRepeatFreq === "weekly" && (
                      <View style={{ flexDirection: 'row', gap: 4, marginBottom: 12 }}>
                        {wdShort.map((d, i) => {
                          const on = fRepeatDays.includes(i);
                          return (
                            <TouchableOpacity key={i}
                              onPress={() => setFRepeatDays(prev => on ? prev.filter(x => x !== i) : [...prev, i])}
                              style={{ flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: Atlas.radius.small,
                                backgroundColor: on ? t.action.primary : c.dim }}>
                              <Text style={{ color: on ? t.text.onAction : c.sub, fontSize: 11, fontFamily: fontFamily.semibold }}>
                                {d}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}

                    {/* End type */}
                    <View style={{ flexDirection: "row", gap: 8 }}>
                      {(["never", "until"] as const).map((type) => {
                        const labels = { never: isUk ? 'Ніколи' : 'Never', until: isUk ? 'До дати' : 'Until' };
                        const on = fRepeatEndType === type;
                        return (
                          <TouchableOpacity key={type} onPress={() => setFRepeatEndType(type)}
                            style={{ flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 9,
                              backgroundColor: on ? t.action.primary : c.dim }}>
                            <Text style={{ color: on ? t.text.onAction : c.sub, fontSize: 12, fontFamily: fontFamily.semibold }}>
                              {labels[type]}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    {fRepeatEndType === 'until' && (
                      <View style={{ marginTop: 8 }}>
                        <TouchableOpacity onPress={() => { Keyboard.dismiss(); setShowRepeatUntilCal(v => !v); }}
                          style={[s.pill, { borderColor: fRepeatUntil ? fColor + '55' : c.border, backgroundColor: fRepeatUntil ? fColor + '10' : c.dim }]}>
                          <IconSymbol name="calendar" size={16} color={fRepeatUntil ? fColor : c.sub} />
                          <Text style={{ color: fRepeatUntil ? fColor : c.sub, fontSize: 13, fontFamily: fontFamily.semibold, marginLeft: 8, flex: 1 }}>
                            {fRepeatUntil
                              ? new Date(fRepeatUntil + 'T00:00').toLocaleDateString(isUk ? 'uk-UA' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })
                              : (isUk ? 'Оберіть дату' : 'Select date')}
                          </Text>
                          <IconSymbol name={showRepeatUntilCal ? 'chevron.up' : 'chevron.down'} size={12} color={c.sub} />
                        </TouchableOpacity>
                        {showRepeatUntilCal && (
                          <View style={{ marginTop: 8 }}>
                            <CalGrid
                              year={repeatUntilCalYear} month={repeatUntilCalMonth} markedDays={new Set()}
                              selectedDate={fRepeatUntil}
                              onPrevMonth={() => { if (repeatUntilCalMonth === 0) { setRepeatUntilCalMonth(11); setRepeatUntilCalYear(y => y - 1); } else setRepeatUntilCalMonth(m => m - 1); }}
                              onNextMonth={() => { if (repeatUntilCalMonth === 11) { setRepeatUntilCalMonth(0); setRepeatUntilCalYear(y => y + 1); } else setRepeatUntilCalMonth(m => m + 1); }}
                              onSelectDay={d => { setFRepeatUntil(toDateStr(d)); setShowRepeatUntilCal(false); }}
                              accent={fColor} border={c.border} sub={c.sub} text={c.text} lang={lang}
                            />
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                )}

                {/* Коментарі (contract §4.4) — лише збережена нарада проєкту. */}
                {initial?.id && initial.projectId && currentUserId ? (
                  <View style={{ marginBottom: 16 }}>
                    <Text style={{ color: c.sub, fontSize: 12, fontFamily: fontFamily.medium, marginBottom: 8 }}>
                      {tr?.commentsTitle ?? (isUk ? 'Коментарі' : 'Comments')}
                    </Text>
                    <CommentsSection
                      projectId={initial.projectId}
                      targetType="meeting"
                      targetId={initial.id}
                      isOwner={isProjectOwner}
                      currentUserId={currentUserId}
                      colors={{ text: c.text, sub: c.sub, border: c.border, dim: c.dim, accent: fColor }}
                      isDark={isDark}
                      locale={isUk ? 'uk-UA' : 'en-US'}
                      tr={tr}
                    />
                  </View>
                ) : null}

              </ScrollView>
              {/* Кнопки — липкий футер поза прокруткою: «Зберегти» завжди видно. */}
              <View style={[s.footer, { borderTopColor: c.border }]}>
                {onDelete && (
                  <TouchableOpacity onPress={onDelete} accessibilityRole="button" accessibilityLabel={tr?.delete ?? (isUk ? 'Видалити' : 'Delete')}
                    style={[s.btn, { backgroundColor: t.status.danger + '14', paddingHorizontal: 16 }]}>
                    <IconSymbol name="trash" size={14} color={t.status.danger} />
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={onClose} style={[s.btn, { flex: 1, backgroundColor: glassOf(t).surfaceSubtle, ...glassRim(t, 'subtle') }]}>
                  <Text style={{ color: t.action.secondaryText, fontFamily: fontFamily.semibold, fontSize: 13 }}>
                    {isUk ? "Скасувати" : "Cancel"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSave} disabled={!canSave}
                  style={[s.btn, { flex: 2, backgroundColor: canSave ? t.action.primary : t.state.disabledBg }]}>
                  <IconSymbol name="calendar.badge.checkmark" size={14} color={canSave ? t.text.onAction : t.state.disabledText} />
                  <Text style={{ color: canSave ? t.text.onAction : t.state.disabledText, fontFamily: fontFamily.semibold, marginLeft: 6, fontSize: 13 }}>
                    {initial?.id ? (isUk ? 'Зберегти' : 'Save') : (isUk ? 'Додати' : 'Add')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  wrapper: { paddingHorizontal: 12, paddingBottom: Platform.OS === 'ios' ? 34 : 16, flexShrink: 1 },
  wrapperWide: { width: '100%', maxWidth: 600, alignSelf: 'center' },
  closeBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: -12 },
  footer: { flexDirection: 'row', gap: 8, paddingTop: 12, marginTop: 4, borderTopWidth: StyleSheet.hairlineWidth },
  // Стеля висоти — числом із useSheetSurface(): відсоток від батька з
  // height:auto у Yoga не рахується, аркуш ріс на всю висоту вмісту, а
  // ScrollView усередині нічого не гортав (NAT-01).
  sheet:   { borderRadius: Atlas.radius.xxlarge, padding: 20, overflow: 'hidden' },
  inp:     { borderRadius: Atlas.radius.medium, minHeight: 44, paddingHorizontal: 16, paddingVertical: 12, fontSize: 14, fontFamily: fontFamily.semibold, borderWidth: 0 },
  pill:    { flexDirection: 'row', alignItems: 'center', borderRadius: 999, minHeight: 44, paddingHorizontal: 16, paddingVertical: 12 },
  chip:    { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  btn:     { minHeight: 48, paddingVertical: 12, borderRadius: 999, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
});
