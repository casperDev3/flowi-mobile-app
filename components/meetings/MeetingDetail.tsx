import { MeetingAudio } from './MeetingAudio';
import { MeetingWorkspace } from './MeetingWorkspace';
import { fontFamily, radius, theme } from '@/constants/theme';
import { dsTokensForText } from '@/components/tasks/dsTokensForText';
/**
 * components/meetings/MeetingDetail.tsx — ПЕРЕГЛЯД зустрічі.
 *
 * Винесено з app/meetings.tsx (renderDetail), бо ту саму деталь тепер
 * відкриває й екран Завдань: тап по зустрічі там раніше одразу відкривав
 * форму редагування, і просто подивитися посилання чи нотатки без ризику
 * щось зачепити було нічим. Дві копії однієї деталі розійшлися б на першій
 * же правці — тому компонент один.
 *
 * Розбитий на дві частини під DetailPane:
 *   MeetingDetailHeader — липка шапка (назва, час, ✎, ✕), стоїть поза прокруткою;
 *   MeetingDetailBody   — дата, місце, посилання, нотатки, записи, таймер, дії.
 *
 * Приймає РОЗГОРНУТИЙ екземпляр (`meeting`) і ОРИГІНАЛ (`original`): дата й
 * позначка повтору показуються такими, як людина натиснула в списку, а
 * таймер, протрекований час і записи — властивість оригіналу, бо копії
 * повторів існують лише в памʼяті.
 */
import React, { useEffect, useRef, useState } from 'react';
import { MeetingComments } from './MeetingComments';
import { LinkedNotesSection } from '@/components/notes/LinkedNotesSection';
import { AccessibilityInfo, LayoutAnimation, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { MeetingProjectChip, type MeetingChipProject } from '@/components/meetings/MeetingProjectChip';
import { ElapsedClock } from '@/components/tasks/ElapsedClock';
import { IconSymbol } from '@/components/ui/icon-symbol';
import type { Translations } from '@/store/translations';
import type { ActiveTimer } from '@/utils/activeTimers';
import { formatClock, formatDuration } from '@/utils/durationFormat';
import { localDateKey } from '@/utils/dateUtils';
import { meetingTrackedSeconds, type Meeting } from '@/utils/meetings';
import { elapsedSince } from '@/utils/taskTimer';
import { dsGlass } from '@/components/shared/dsTheme';

// DS v2: глибока лаванда (акцент tasks) і статусні токени замість легасі #6366F1/#10B981/#EF4444.
// Тема — за кольором тексту палітри (без хуків: компонент рендериться в тестах).
// DS v2.1: акцент зустрічей — info (ink на склі, ≥ 4.5:1 в обох темах).
const accentFor = (dark: boolean) => dsGlass(dark).accent.info.ink;
const HIT = { top: 10, bottom: 10, left: 10, right: 10 };

export interface MeetingDetailColors {
  text: string;
  sub: string;
  border: string;
  dim: string;
}

type DurationTr = Pick<Translations, 'unitHour' | 'unitHourLong' | 'unitMinute'>;

function durationUnits(tr: DurationTr) {
  return { hour: tr.unitHour, hourLong: tr.unitHourLong, minute: tr.unitMinute };
}

/** «Сьогодні» / «Завтра» / «3 дн тому» / «Понеділок, 14 вересня». */
export function meetingDayLabel(
  dateStr: string,
  now: Date,
  tr: Pick<Translations, 'today' | 'tomorrow' | 'meetingDaysAgo'>,
  locale: string,
): string {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (dateStr === localDateKey(today)) return tr.today;
  if (dateStr === localDateKey(tomorrow)) return tr.tomorrow;
  const d = new Date(`${dateStr}T00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff < 0) return tr.meetingDaysAgo.replace('{n}', String(Math.abs(diff)));
  const label = d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

// ─── Шапка ────────────────────────────────────────────────────────────────────

export interface MeetingDetailHeaderProps {
  meeting: Meeting;
  original: Meeting;
  onEdit: () => void;
  onClose: () => void;
  /** «Перенести / Копіювати в…» (B38). Без нього кнопки немає. */
  onMove?: () => void;
  /** Колонка праворуч (планшет) — без «ручки» листа. */
  isExpanded: boolean;
  colors: MeetingDetailColors;
  tr: Translations;
}

export function MeetingDetailHeader({ meeting, original, onEdit, onClose, onMove, isExpanded, colors: c, tr }: MeetingDetailHeaderProps) {
  const recurring = !!meeting._origId || !!original.recurrence;
  const dur = formatDuration(Math.max(0, meeting.durationMinutes || 0) * 60, durationUnits(tr));
  return (
    <View style={st.headerWrap}>
      {!isExpanded ? <View style={[st.handle, { backgroundColor: c.border }]} /> : null}
      <View style={st.headerRow}>
        {/* Omni (DS v2.2): колір наради — кругла icon-chip, а не бічна смуга. */}
        <View style={[st.colorChip, { backgroundColor: meeting.color + '26' }]}>
          <IconSymbol name="person.2.fill" size={16} color={meeting.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={2} accessibilityRole="header" style={[st.title, { color: c.text }]}>
            {meeting.title}
          </Text>
          <View style={st.timeRow}>
            <Text style={{ fontSize: 14, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'], color: meeting.color }}>{meeting.time || '--:--'}</Text>
            <Text style={{ fontSize: 13, color: c.sub }}>·</Text>
            <Text style={{ fontSize: 13, color: c.sub }}>{dur}</Text>
            {recurring ? (
              <IconSymbol name="repeat" size={12} color={meeting.color + 'BB'} />
            ) : null}
          </View>
        </View>
        {onMove ? (
          <TouchableOpacity
            onPress={onMove}
            testID="meeting-detail-move"
            hitSlop={HIT}
            accessibilityRole="button"
            accessibilityLabel={tr.recordMoveAction}
            style={st.headerBtn}>
            <IconSymbol name="folder" size={16} color={c.sub} />
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity
          onPress={onEdit}
          hitSlop={HIT}
          accessibilityRole="button"
          accessibilityLabel={tr.edit}
          style={st.headerBtn}>
          <IconSymbol name="pencil" size={16} color={c.sub} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onClose}
          hitSlop={HIT}
          accessibilityRole="button"
          accessibilityLabel={tr.close}
          style={st.headerBtn}>
          <IconSymbol name="xmark" size={16} color={c.sub} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Тіло ─────────────────────────────────────────────────────────────────────

export interface MeetingDetailBodyProps {
  meeting: Meeting;
  original: Meeting;
  /** Проєкт серії (meetingProject(original, projects)); null/відсутній — без чипа. */
  project?: MeetingChipProject | null;
  /** Таймер ОРИГІНАЛУ, якщо йде. */
  timer?: ActiveTimer;
  onToggleTimer: () => void;
  onEdit: () => void;
  /** Без цих колбеків блок записів і кнопка «Записати» не показуються (екран Завдань). */
  onRecord?: () => void;
  onPlayRecording?: (uri: string) => void;
  onDeleteRecording?: (uri: string) => void;
  playingUri?: string | null;
  /**
   * Деталь — модал (телефон): закрити її перед переходом у редактор
   * повʼязаної нотатки. На широкому (колонка) — не передавати.
   */
  onBeforeOpenNote?: () => void;
  /** «Перенести» без форми (екземпляр повтору — лише він). Не передано — кнопки немає. */
  onReschedule?: () => void;
  colors: MeetingDetailColors;
  tr: Translations;
  locale: string;
}

export function MeetingDetailBody({
  meeting, original, project, timer, onToggleTimer, onEdit, onRecord, onPlayRecording, onDeleteRecording, playingUri,
  onBeforeOpenNote, onReschedule, colors: c, tr, locale,
}: MeetingDetailBodyProps) {
  const t = dsTokensForText(c.text);
  const ACCENT = accentFor(t === theme.dark);
  const GREEN = t.status.success;
  const RED = t.status.danger;
  const [tab, setTab] = useState('info');
  const reduceMotion = useRef(true);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (active) reduceMotion.current = value; });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', value => { reduceMotion.current = value; });
    return () => { active = false; subscription.remove(); };
  }, []);
  const selectTab = (next: string) => {
    if (next === tab) return;
    if (!reduceMotion.current) LayoutAnimation.configureNext({ ...LayoutAnimation.Presets.easeInEaseOut, duration: 200 });
    setTab(next);
  };
  const en = locale.startsWith('en');
  const tabs = [{ id: 'info', label: en ? 'Info' : 'Інформація' }, { id: 'agenda', label: en ? 'Agenda' : 'Порядок денний' }, { id: 'notes', label: en ? 'Notes' : 'Нотатки' }, { id: 'media', label: en ? 'Media' : 'Медіа' }, { id: 'comments', label: en ? 'Comments' : 'Коментарі' }];
  const units = durationUnits(tr);
  const tracked = meetingTrackedSeconds(original);
  const recordings = original.recordings ?? [];
  const showRecordings = recordings.length > 0 && !!onPlayRecording;

  const openLink = () => {
    const raw = (meeting.link ?? '').trim();
    if (!raw) return;
    const url = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
    Linking.openURL(url).catch(e => {
      if (__DEV__) console.warn('[meetings] не вдалося відкрити посилання:', e);
    });
  };

  return (
    <View>
      {/* Проєкт — рівень серії, тому з оригіналу (екземпляри успадковують). */}
      {project ? (
        <View style={{ marginBottom: 8 }}>
          <MeetingProjectChip project={project} textColor={c.text} size="md" maxWidth={320} />
        </View>
      ) : null}

      {/* Fluent 2 (паритет із вебом .ds-tab): прозорі вкладки, активна — пряма риска 2 px. */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" style={{ marginBottom: 10, flexGrow: 0, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.border.hairline }} contentContainerStyle={{ gap: 4 }}>
        {tabs.map(item => <TouchableOpacity key={item.id} accessibilityRole="tab" accessibilityState={{ selected: tab === item.id }} onPress={() => selectTab(item.id)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: radius.control }}>{tab === item.id ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, borderRadius: 0, backgroundColor: t.action.primary }} /> : null}<Text style={{ color: tab === item.id ? t.text.primary : t.text.secondary, fontFamily: fontFamily.semibold, fontSize: 13 }}>{item.label}</Text></TouchableOpacity>)}
      </ScrollView>
      <View style={{ display: tab === 'info' ? 'flex' : 'none' }}>
      {/* Date */}
      <View style={[st.row, { backgroundColor: c.dim }]}>
        <IconSymbol name="calendar" size={16} color={c.sub} />
        <Text style={[st.rowText, { color: c.text }]}>{meetingDayLabel(meeting.date, new Date(), tr, locale)}</Text>
      </View>

      {/* Location */}
      {meeting.location ? (
        <View style={[st.row, { backgroundColor: c.dim }]}>
          <IconSymbol name="mappin" size={16} color={c.sub} />
          <Text style={[st.rowText, { color: c.text, flex: 1 }]}>{meeting.location}</Text>
        </View>
      ) : null}

      {/* Link */}
      {meeting.link ? (
        <TouchableOpacity
          onPress={openLink}
          accessibilityRole="link"
          accessibilityLabel={tr.meetingOpenLink}
          activeOpacity={0.75}
          style={[st.row, { backgroundColor: c.dim }]}>
          <IconSymbol name="link" size={16} color={ACCENT} />
          <Text style={[st.rowText, { color: ACCENT, flex: 1, fontFamily: fontFamily.semibold }]} numberOfLines={1}>
            {meeting.link}
          </Text>
        </TouchableOpacity>
      ) : null}

      {/* Notes */}
      {meeting.notes ? (
        <View style={[st.row, { backgroundColor: c.dim, alignItems: 'flex-start', paddingTop: 12, paddingBottom: 12 }]}>
          <IconSymbol name="note.text" size={16} color={c.sub} />
          <Text style={{ fontSize: 13, fontFamily: fontFamily.regular, color: c.sub, marginLeft: 10, flex: 1, lineHeight: 19 }}>{meeting.notes}</Text>
        </View>
      ) : null}

      </View>
      <View style={{ display: tab === 'media' ? 'flex' : 'none' }}>
      {/* Recordings */}
      {showRecordings ? (
        <View style={{ marginBottom: 8 }}>
          <Text style={[st.sectionLabel, { color: c.sub }]}>
            {tr.meetingRecordings.replace('{n}', String(recordings.length))}
          </Text>
          {recordings.map((uri, idx) => (
            <View key={uri} style={[st.row, { backgroundColor: c.dim, marginBottom: 6 }]}>
              <IconSymbol name="waveform" size={16} color={ACCENT} />
              <Text style={[st.rowText, { color: c.text, flex: 1, fontSize: 13 }]}>
                {tr.meetingRecordingItem.replace('{n}', String(idx + 1))}
              </Text>
              <TouchableOpacity
                onPress={() => onPlayRecording?.(uri)}
                accessibilityRole="button"
                style={[st.smallBtn, { backgroundColor: t.surface.card }]}>
                <IconSymbol name={playingUri === uri ? 'pause.fill' : 'play.fill'} size={12} color={ACCENT} />
              </TouchableOpacity>
              {onDeleteRecording ? (
                <TouchableOpacity
                  onPress={() => onDeleteRecording(uri)}
                  accessibilityRole="button"
                  accessibilityLabel={tr.delete}
                  style={[st.smallBtn, { backgroundColor: t.surface.card, marginLeft: 4 }]}>
                  <IconSymbol name="trash" size={12} color={RED} />
                </TouchableOpacity>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      <MeetingAudio key={`audio-${original.id}`} meeting={original} colors={c} />
      </View>
      <View style={{ display: tab === 'agenda' || tab === 'notes' ? 'flex' : 'none' }}>
        <MeetingWorkspace key={`workspace-${original.id}`} meeting={original} date={meeting.date} colors={c} section={tab === 'notes' ? 'notes' : 'agenda'} />
        {/* Нотатки з linkedMeetingId серії (оригіналу) + «+ Нотатка» — особиста, лише зі звʼязком. */}
        {tab === 'notes' ? (
          <LinkedNotesSection key={`linked-notes-${original.id}`} target={{ meetingId: original.id }}
            colors={c} beforeOpen={onBeforeOpenNote} />
        ) : null}
      </View>
      <View style={{ display: tab === 'comments' ? 'flex' : 'none' }}><MeetingComments meeting={original} colors={c} tr={tr} locale={locale} /></View>
      <View style={{ display: tab === 'info' ? 'flex' : 'none' }}>

      {/* Таймер наради. Реєстр той самий, що у завдань (active_timers), тому
          запущена звідси нарада видно й на вкладці «Час», і в повноекранній
          сітці. Завершена сесія лягає в timeEntries ОРИГІНАЛУ. */}
      <View style={[st.row, {
        backgroundColor: c.dim,
      }]}>
        <IconSymbol name="timer" size={16} color={timer ? GREEN : c.sub} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          {timer ? (
            <ElapsedClock
              running
              seconds={now => elapsedSince(timer.startedAt, now)}
              format={formatClock}
              style={{ fontSize: 20, fontFamily: fontFamily.light, letterSpacing: -0.4, fontVariant: ['tabular-nums'], color: c.text }}
            />
          ) : (
            <Text style={{ fontSize: 14, fontFamily: fontFamily.regular, fontVariant: ['tabular-nums'], color: c.text }}>
              {tracked > 0 ? formatDuration(tracked, units) : tr.meetingNotTracked}
            </Text>
          )}
          {timer && tracked > 0 ? (
            <Text style={{ fontSize: 12, fontFamily: fontFamily.regular, color: c.sub, marginTop: 2 }}>
              {tr.meetingTrackedBefore.replace('{time}', formatDuration(tracked, units))}
            </Text>
          ) : null}
        </View>
        <TouchableOpacity
          onPress={onToggleTimer}
          accessibilityRole="button"
          accessibilityLabel={timer ? tr.meetingTimerStopA11y : tr.meetingTimerStartA11y}
          style={[st.btn, {
            paddingHorizontal: 16, gap: 6,
            backgroundColor: timer ? t.surface.card : t.action.primary,
          }]}>
          <IconSymbol name={timer ? 'stop.fill' : 'play.fill'} size={12} color={timer ? RED : t.text.onAction} />
          <Text style={{ color: timer ? t.action.secondaryText : t.text.onAction, fontSize: 13, fontFamily: fontFamily.semibold }}>
            {timer ? tr.meetingTimerStop : tr.meetingTimerStart}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Action buttons */}
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
        {onRecord ? (
          <TouchableOpacity
            onPress={onRecord}
            accessibilityRole="button"
            style={[st.btn, { flex: 1, gap: 6, backgroundColor: t.action.primary }]}>
            <IconSymbol name="mic.fill" size={16} color={t.text.onAction} />
            <Text style={{ color: t.text.onAction, fontSize: 14, fontFamily: fontFamily.semibold }}>{tr.meetingRecord}</Text>
          </TouchableOpacity>
        ) : null}
        {onReschedule ? (
          <TouchableOpacity
            testID="meeting-detail-reschedule"
            onPress={onReschedule}
            accessibilityRole="button"
            style={[st.btn, { flex: 1, gap: 6, backgroundColor: t.surface.subtle }]}>
            <IconSymbol name="calendar.badge.clock" size={16} color={t.action.secondaryText} />
            <Text style={{ color: t.action.secondaryText, fontSize: 14, fontFamily: fontFamily.semibold }}>{tr.mtgReschedule}</Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity
          onPress={onEdit}
          accessibilityRole="button"
          style={[st.btn, { flex: 1, gap: 6, backgroundColor: t.surface.subtle }]}>
          <IconSymbol name="pencil" size={16} color={t.action.secondaryText} />
          <Text style={{ color: t.action.secondaryText, fontSize: 14, fontFamily: fontFamily.semibold }}>{tr.edit}</Text>
        </TouchableOpacity>
      </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  headerWrap:   { paddingBottom: 16 },
  handle:       { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 8 },
  headerRow:    { flexDirection: 'row', alignItems: 'center', gap: 12 },
  colorChip:    { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  title:        { fontSize: 20, fontFamily: fontFamily.semibold },
  timeRow:      { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  headerBtn:    { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  row:          { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.nestedCompact, marginBottom: 8 },
  rowText:      { fontSize: 14, fontFamily: fontFamily.regular, marginLeft: 10 },
  sectionLabel: { fontSize: 12, fontFamily: fontFamily.medium, marginBottom: 6 },
  smallBtn:     { width: 30, height: 30, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  btn:          { minHeight: 44, paddingVertical: 12, borderRadius: radius.pill, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
});
