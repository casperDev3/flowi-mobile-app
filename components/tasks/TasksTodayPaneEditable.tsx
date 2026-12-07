/**
 * components/tasks/TasksTodayPaneEditable.tsx — колонка «Сьогодні» з правкою
 * графіка «Активність дня».
 *
 * TasksTodayPane навмисно не тягне сховище й тему (рендериться в юніт-тестах
 * без моків), тому аркуші правки й запис живуть тут, а екрани (Завдання,
 * Завдання проєкту) монтують цю обгортку з тими самими пропсами.
 *
 *  • тап по завершеній сесії → аркуш: назва, початок/кінець (день — лише
 *    для читання, чипи днів — коли сесія перетинає північ; час — поле HH:MM
 *    і кроки ±5/±15 хв), тривалість, перевірка одразу під полями,
 *    «Зберегти», «Видалити сесію» (з підтвердженням), «Скасувати»;
 *  • тап по таймеру, що йде → підказка «спершу зупиніть» + «Зупинити таймер»;
 *  • «Очистити проміжок» → аркуш «від–до» доби з пресетами й підсумком.
 *
 * Після кожного запису (збереження, видалення, очищення) — тост «Скасувати»
 * екрана-господаря (`showUndo`): він повертає сесії до знімка ДО правки.
 *
 * Арифметика — utils/dayActivityEdit.ts, запис — store/day-activity-ops.ts.
 */
import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';

import { SheetModal } from '@/components/shared/SheetModal';
import { useDSTheme } from '@/components/shared/useDSTheme';
import { glassOf } from '@/components/shared/dsTheme';
import { TasksTodayPane, type TasksTodayPaneProps } from '@/components/tasks/TasksTodayPane';
import { fontFamily, radius } from '@/constants/theme';
import { applySessionChanges, type DayActivityWriteResult } from '@/store/day-activity-ops';
import { updateSynced } from '@/store/synced-storage';
import { loadData } from '@/store/storage';
import { MEETINGS_KEY, TASKS_KEY, TIME_ENTRIES_KEY } from '@/store/timer-ops';
import { useTimerContext } from '@/store/timer-context';
import { localDateKey, parseLocalDateInput } from '@/utils/dateUtils';
import type { DayActivityBlock } from '@/utils/dayActivity';
import {
  clearRange,
  dayMinuteToMs,
  deleteSession,
  editSession,
  mirrorMatches,
  sessionBounds,
  validateSessionEdit,
  type MirrorRecord,
  type SessionChange,
  type SessionEditError,
  type SessionEntry,
  type SessionSource,
} from '@/utils/dayActivityEdit';
import type { Meeting } from '@/utils/meetings';
import type { Task } from '@/utils/taskUtils';
import { formatDuration } from '@/utils/durationFormat';
import { clockText, parseClock } from '@/utils/timeEntryEdit';

type Target = { mode: 'edit'; block: DayActivityBlock } | { mode: 'clear' };

function hhmm(ms: number): string {
  const d = new Date(ms);
  return clockText(d.getHours() * 60 + d.getMinutes());
}

function parseDateTime(date: string, time: string): number {
  const d = parseLocalDateInput(date);
  const m = parseClock(time);
  if (!d || m === null) return NaN;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, m).getTime();
}

/** Тост екрана-господаря: повідомлення + (необов'язково) «Скасувати». */
export type ShowUndo = (message: string, onUndo?: () => void) => void;

/** Межа сесії з явним кінцем — щоб відновлення повертало рівно ті межі. */
function withEnd(entry: SessionEntry): SessionEntry {
  if (entry.endedAt) return entry;
  const b = sessionBounds(entry);
  return b ? { ...entry, endedAt: new Date(b.end).toISOString() } : entry;
}

/**
 * Повернути сесії до стану ДО `changes` (undo).
 *
 *  • видалена сесія — спершу повертається в timeEntries джерела (applyToEntries
 *    лише замінює наявні записи), далі тотожна зміна підтягує дзеркало;
 *  • змінена чи обрізана — перший шматок отримує старі межі;
 *  • поділена — друга половина зникає.
 */
export async function undoSessionChanges(
  changes: readonly SessionChange[],
  /** Дзеркала в time_entries ДО правки (snapshotMirrors) — повертаються як були. */
  mirrors: readonly MirrorRecord[] = [],
): Promise<DayActivityWriteResult> {
  const deleted = changes.filter(c => c.after.length === 0);
  const reinsert = <T extends { id: string; timeEntries?: SessionEntry[] }>(kind: SessionChange['kind']) => (list: T[]): T[] => {
    let touched = false;
    const next = list.map(item => {
      const missing = deleted.filter(c => c.kind === kind && c.sourceId === item?.id
        && !(item.timeEntries ?? []).some(e => e?.id === c.before.id));
      if (!missing.length) return item;
      touched = true;
      return { ...item, timeEntries: [...(item.timeEntries ?? []), ...missing.map(c => withEnd(c.before))] };
    });
    return touched ? next : list;
  };
  if (deleted.some(c => c.kind === 'task')) await updateSynced<Task>(TASKS_KEY, reinsert<Task>('task') as (l: Task[]) => Task[]);
  if (deleted.some(c => c.kind === 'meeting')) await updateSynced<Meeting>(MEETINGS_KEY, reinsert<Meeting>('meeting') as (l: Meeting[]) => Meeting[]);

  // Дзеркала видалених сесій: reconcileMirrors сам їх не відтворить (для
  // нарад не створює взагалі, для задач — під новим id і без назви).
  if (deleted.length && mirrors.length) {
    await updateSynced<MirrorRecord>(TIME_ENTRIES_KEY, records => {
      const missing = mirrors.filter(m => !records.some(r => r?.id === m.id));
      return missing.length ? [...missing, ...records] : records;
    });
  }

  const inverse: SessionChange[] = [];
  for (const c of changes) {
    const restored = withEnd(c.before);
    if (!c.after.length) {
      inverse.push({ kind: c.kind, sourceId: c.sourceId, before: restored, after: [restored] });
      continue;
    }
    inverse.push({ kind: c.kind, sourceId: c.sourceId, before: c.after[0], after: [restored] });
    for (const extra of c.after.slice(1)) inverse.push({ kind: c.kind, sourceId: c.sourceId, before: extra, after: [] });
  }
  const res = await applySessionChanges(inverse);
  return { ...res, tasks: res.tasks || deleted.some(c => c.kind === 'task'), meetings: res.meetings || deleted.some(c => c.kind === 'meeting') };
}

export function TasksTodayPaneEditable({ editable = true, clearable = true, showUndo, ...props }: TasksTodayPaneProps & {
  /** false — графік лише показує (глядач проєкту). */
  editable?: boolean;
  /**
   * false — без «Очистити проміжок». Сесії не знають автора, а графік проєкту
   * показує час УСІХ учасників: масове очищення там стирало б чужу роботу.
   */
  clearable?: boolean;
  /**
   * Тост «Скасувати» екрана (useUndoToast). Тост живе на екрані, а не тут:
   * колонка стоїть у прокрутці чи бічній зоні, і абсолютний тост усередині
   * неї опинився б не там. Немає — правки пишуться без тосту.
   */
  showUndo?: ShowUndo;
}) {
  const [target, setTarget] = useState<Target | null>(null);
  const close = useCallback(() => setTarget(null), []);
  const { tasks, meetings } = props.activitySources;

  const sources = useMemo<SessionSource[]>(() => [
    ...tasks.map(t => ({ kind: 'task' as const, id: t.id, title: t.title, timeEntries: t.timeEntries })),
    ...meetings.map(m => ({ kind: 'meeting' as const, id: m.id, title: m.title, timeEntries: m.timeEntries })),
  ], [tasks, meetings]);

  return (
    <>
      <TasksTodayPane
        {...props}
        onPressActivity={editable ? block => setTarget({ mode: 'edit', block }) : undefined}
        onClearRange={editable && clearable ? () => setTarget({ mode: 'clear' }) : undefined}
      />
      <SheetModal visible={!!target} onClose={close}>
        {target?.mode === 'edit' && (
          <SessionEditor block={target.block} sources={sources} tr={props.tr} units={units(props.tr)} locale={props.locale} onDone={close} showUndo={showUndo} />
        )}
        {target?.mode === 'clear' && (
          <ClearRangeEditor day={props.today} sources={sources} tr={props.tr} units={units(props.tr)} onDone={close} showUndo={showUndo} />
        )}
      </SheetModal>
    </>
  );
}

function units(tr: TasksTodayPaneProps['tr']) {
  return { hour: tr.unitHour, hourLong: tr.unitHourLong, minute: tr.unitMinute };
}

type Tr = TasksTodayPaneProps['tr'];
type Units = ReturnType<typeof units>;

/** Каркас аркуша: тло, прокрутка (кнопки ніколи не за екраном, NEW-01). */
function SheetBody({ title, children }: { title: string; children: React.ReactNode }) {
  const { t } = useDSTheme();
  const { height } = useWindowDimensions();
  return (
    <View style={[st.sheet, { backgroundColor: glassOf(t).sheet, maxHeight: height * 0.88 }]}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text accessibilityRole="header" numberOfLines={2} style={[st.title, { color: t.text.primary }]}>{title}</Text>
        {children}
      </ScrollView>
    </View>
  );
}

function Field({ label, value, onChange, placeholder, testID }: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string; testID?: string;
}) {
  const { t } = useDSTheme();
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <Text style={[st.label, { color: t.text.secondary }]}>{label}</Text>
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={t.text.muted}
        accessibilityLabel={label}
        autoCorrect={false}
        keyboardType="numbers-and-punctuation"
        style={[st.input, { color: t.text.primary, backgroundColor: glassOf(t).surfaceSubtle }]}
      />
    </View>
  );
}

function Btn({ label, onPress, kind = 'secondary', disabled, testID }: {
  label: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger'; disabled?: boolean; testID?: string;
}) {
  const { t } = useDSTheme();
  const bg = kind === 'primary' ? t.action.primary : kind === 'danger' ? t.status.danger : glassOf(t).surfaceSubtle;
  const fg = kind === 'secondary' ? t.text.primary : t.text.onAction;
  return (
    <TouchableOpacity
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={[st.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : 1 }]}>
      <Text numberOfLines={1} style={{ color: fg, fontSize: 15, fontFamily: fontFamily.semibold }}>{label}</Text>
    </TouchableOpacity>
  );
}

function ErrorText({ text }: { text: string | null }) {
  const { t } = useDSTheme();
  if (!text) return null;
  return <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[st.error, { color: t.status.danger }]}>{text}</Text>;
}

/** Дзеркала time_entries, які зачепить `changes` — знімок для undo. */
async function snapshotMirrors(changes: readonly SessionChange[], sources: readonly SessionSource[]): Promise<MirrorRecord[]> {
  try {
    const records = await loadData<MirrorRecord[]>(TIME_ENTRIES_KEY, []);
    if (!Array.isArray(records)) return [];
    return records.filter(r => changes.some(c => {
      const title = sources.find(src => src.kind === c.kind && src.id === c.sourceId)?.title ?? '';
      return mirrorMatches(r, c, title);
    }));
  } catch (e) {
    if (__DEV__) console.warn('[day-activity] знімок time_entries не прочитався:', e);
    return [];
  }
}

/**
 * Запис зі знімком для «Скасувати»: після успіху аркуш закривається, а тост
 * повертає сесії до стану до правки тим самим шляхом запису.
 */
function useUndoableWrite(tr: Tr, showUndo: ShowUndo | undefined, sources: readonly SessionSource[]) {
  const { notifyTimeDataChanged } = useTimerContext();
  return useCallback(async (changes: readonly SessionChange[], message: string) => {
    const mirrors = showUndo && changes.some(c => c.after.length === 0) ? await snapshotMirrors(changes, sources) : [];
    const res = await applySessionChanges(changes);
    notifyTimeDataChanged(res);
    showUndo?.(message, () => {
      void undoSessionChanges(changes, mirrors)
        .then(r => notifyTimeDataChanged(r))
        .catch(e => {
          if (__DEV__) console.warn('[day-activity] скасування не вдалося:', e);
          notifyTimeDataChanged({ tasks: true, meetings: true, timeEntries: true });
          showUndo(tr.dayActErrSave);
        });
    });
  }, [notifyTimeDataChanged, showUndo, tr.dayActErrSave, sources]);
}

/** Кроки часу межі сесії, хв. */
const STEPS = [-15, -5, 5, 15] as const;

function Stepper({ testIDPrefix, label, unit, onStep }: { testIDPrefix: string; label: string; unit: string; onStep: (min: number) => void }) {
  const { t } = useDSTheme();
  return (
    <View style={st.steps}>
      {STEPS.map(step => {
        const text = `${step > 0 ? '+' : '−'}${Math.abs(step)}`;
        return (
          <TouchableOpacity
            key={step}
            testID={`${testIDPrefix}-${step > 0 ? 'plus' : 'minus'}${Math.abs(step)}`}
            onPress={() => onStep(step)}
            accessibilityRole="button"
            accessibilityLabel={`${label} ${text} ${unit}`}
            style={[st.step, { backgroundColor: glassOf(t).surfaceSubtle }]}>
            <Text style={{ color: t.text.primary, fontSize: 14, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] }}>{text}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
function dayText(key: string, locale: string): string {
  const d = parseLocalDateInput(key);
  if (!d) return key;
  const raw = d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'long' });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

/**
 * Межа сесії: день (лише для читання; чипи днів — коли сесія перетинає
 * північ), поле часу HH:MM і кроки ±5/±15 хв.
 */
function BoundaryEditor({ title, which, dayKey, dayOptions, time, onDay, onTime, onStep, locale, tr }: {
  title: string;
  which: 'start' | 'end';
  dayKey: string;
  dayOptions: readonly string[];
  time: string;
  onDay: (key: string) => void;
  onTime: (v: string) => void;
  onStep: (min: number) => void;
  locale: string;
  tr: Tr;
}) {
  const { t } = useDSTheme();
  return (
    <View>
      <Text style={[st.group, { color: t.text.primary }]}>{title}</Text>
      {dayOptions.length > 1 ? (
        <View style={[st.row, { marginBottom: 8 }]} accessibilityRole="radiogroup" accessibilityLabel={`${title} · ${tr.dayActDateLabel}`}>
          {dayOptions.map(key => {
            const on = key === dayKey;
            return (
              <TouchableOpacity
                key={key}
                testID={`day-activity-${which}-day-${key}`}
                onPress={() => onDay(key)}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                style={[st.dayChip, { backgroundColor: on ? t.action.primary : glassOf(t).surfaceSubtle }]}>
                <Text numberOfLines={1} style={{ color: on ? t.text.onAction : t.text.primary, fontSize: 13, fontFamily: fontFamily.semibold }}>
                  {dayText(key, locale)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        <Text testID={`day-activity-${which}-day`} style={[st.body, { color: t.text.secondary, marginBottom: 6 }]}>{dayText(dayKey, locale)}</Text>
      )}
      <View style={[st.row, { alignItems: 'flex-end' }]}>
        <Field testID={`day-activity-${which}-time`} label={`${title} · ${tr.dayActTimeLabel}`} value={time} onChange={onTime} placeholder="09:00" />
      </View>
      <Stepper testIDPrefix={`day-activity-${which}`} label={title} unit={tr.unitMinute} onStep={onStep} />
    </View>
  );
}

function errorText(tr: Tr, e: SessionEditError | 'missing'): string {
  if (e === 'order') return tr.dayActErrOrder;
  if (e === 'future') return tr.dayActErrFuture;
  return tr.dayActErrInvalid;
}

function SessionEditor({ block, sources, tr, units: u, locale, onDone, showUndo }: {
  block: DayActivityBlock; sources: readonly SessionSource[]; tr: Tr; units: Units; locale: string; onDone: () => void;
  showUndo?: ShowUndo;
}) {
  const { t } = useDSTheme();
  const { stopTimer, notifyTimeDataChanged } = useTimerContext();
  const write = useUndoableWrite(tr, showUndo, sources);
  const source = sources.find(s => s.id === block.sourceId && s.kind === block.kind);
  const start0 = block.startTs ?? 0;
  const end0 = block.endTs ?? 0;
  // Початкові тексти полів: поки пару «дата + час» не чіпали, межа лишається
  // ТОЧНОЮ (з секундами й мс). Інакше поля HH:MM обрізали б секунди, і
  // «Зберегти» без змін переписувало б сесію та ставило її в синк.
  const [initial] = useState(() => ({
    startDate: localDateKey(new Date(start0)), startTime: hhmm(start0),
    endDate: localDateKey(new Date(end0)), endTime: hhmm(end0),
  }));
  const [startDate, setStartDate] = useState(initial.startDate);
  const [startTime, setStartTime] = useState(initial.startTime);
  const [endDate, setEndDate] = useState(initial.endDate);
  const [endTime, setEndTime] = useState(initial.endTime);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const startMs = startDate === initial.startDate && startTime === initial.startTime && block.startTs !== undefined
    ? start0 : parseDateTime(startDate, startTime);
  const endMs = endDate === initial.endDate && endTime === initial.endTime && block.endTs !== undefined
    ? end0 : parseDateTime(endDate, endTime);
  const preview = Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs
    ? formatDuration(Math.floor((endMs - startMs) / 1000), u) : '—';
  const touched = startDate !== initial.startDate || startTime !== initial.startTime
    || endDate !== initial.endDate || endTime !== initial.endTime;
  // Перевірка одразу під полями, а не лише після «Зберегти».
  const liveError = touched ? validateSessionEdit(startMs, endMs, Date.now()) : null;
  // Дні, між якими можна обирати: ті, яких сесія торкається (чипи — лише
  // коли їх більше одного, тобто сесія перетинає північ).
  const dayOptions = [...new Set([initial.startDate, initial.endDate, startDate, endDate])].sort();
  const step = (which: 'start' | 'end', minutes: number) => {
    const base = which === 'start' ? startMs : endMs;
    const from = Number.isFinite(base) ? base : (which === 'start' ? start0 : end0);
    const next = new Date(from + minutes * 60_000);
    // Крок рахуємо від цілої хвилини: «21:08:37 +5» — це 21:13, а не 21:13:37.
    next.setSeconds(0, 0);
    if (which === 'start') { setStartDate(localDateKey(next)); setStartTime(hhmm(next.getTime())); }
    else { setEndDate(localDateKey(next)); setEndTime(hhmm(next.getTime())); }
    setSaveError(null);
  };

  if (block.running) {
    return (
      <SheetBody title={tr.dayActRunningTitle}>
        <Text style={[st.body, { color: t.text.primary }]}>{block.label}</Text>
        <Text style={[st.body, { color: t.text.secondary, marginTop: 8 }]}>{tr.dayActRunningHint}</Text>
        <View style={st.actions}>
          {block.timerId && (
            <Btn
              testID="day-activity-stop-timer"
              kind="primary"
              label={tr.dayActStopTimer}
              onPress={() => { void stopTimer(block.timerId!).finally(onDone); }}
            />
          )}
          <Btn label={tr.close} onPress={onDone} />
        </View>
      </SheetBody>
    );
  }

  const run = async (changes: Parameters<typeof applySessionChanges>[0], message: string) => {
    setBusy(true);
    setSaveError(null);
    try {
      await write(changes, message);
      onDone();
    } catch (e) {
      if (__DEV__) console.warn('[day-activity] запис не вдався:', e);
      // Частина колекцій могла вже записатись — перечитати всі, щоб повтор
      // рахувався від свіжих сесій (інакше повторний поділ дублював би половину).
      notifyTimeDataChanged({ tasks: true, meetings: true, timeEntries: true });
      setSaveError(tr.dayActErrSave);
      setBusy(false);
    }
  };

  const onSave = () => {
    if (!source || !block.sessionId) { setSaveError(tr.dayActErrSave); return; }
    const r = editSession(source, block.sessionId, startMs, endMs, Date.now());
    if (!r.ok) { setSaveError(errorText(tr, r.error)); return; }
    if (!r.change) { onDone(); return; }
    void run([r.change], tr.uxDayActSessionSaved);
  };

  const onDelete = () => {
    if (!source || !block.sessionId) { setSaveError(tr.dayActErrSave); return; }
    const change = deleteSession(source, block.sessionId);
    if (!change) { onDone(); return; }
    void run([change], tr.uxDayActSessionDeleted);
  };

  return (
    <SheetBody title={block.label}>
      <Text style={[st.caption, { color: t.text.secondary }]}>{tr.dayActEditTitle}</Text>

      <BoundaryEditor
        title={tr.dayActStart}
        which="start"
        dayKey={startDate}
        dayOptions={dayOptions}
        time={startTime}
        onDay={key => { setStartDate(key); setSaveError(null); }}
        onTime={v => { setStartTime(v); setSaveError(null); }}
        onStep={m => step('start', m)}
        locale={locale}
        tr={tr}
      />
      <BoundaryEditor
        title={tr.dayActEnd}
        which="end"
        dayKey={endDate}
        dayOptions={dayOptions}
        time={endTime}
        onDay={key => { setEndDate(key); setSaveError(null); }}
        onTime={v => { setEndTime(v); setSaveError(null); }}
        onStep={m => step('end', m)}
        locale={locale}
        tr={tr}
      />
      <Text style={[st.body, { color: t.text.secondary, marginTop: 10 }]}>
        {tr.dayActDuration}: <Text style={{ color: t.text.primary, fontFamily: fontFamily.semibold }}>{preview}</Text>
      </Text>
      <ErrorText text={saveError ?? (liveError ? errorText(tr, liveError) : null)} />

      {confirmDelete ? (
        <View style={[st.confirm, { backgroundColor: glassOf(t).surfaceSubtle }]}>
          <Text style={[st.body, { color: t.text.primary }]}>{tr.dayActDeleteConfirm}</Text>
          <View style={st.actions}>
            <Btn testID="day-activity-delete-yes" kind="danger" label={tr.dayActDeleteYes} onPress={onDelete} disabled={busy} />
            <Btn label={tr.cancel} onPress={() => setConfirmDelete(false)} disabled={busy} />
          </View>
        </View>
      ) : (
        <View style={st.actions}>
          <Btn testID="day-activity-save" kind="primary" label={tr.save} onPress={onSave} disabled={busy || !!liveError} />
          <Btn testID="day-activity-delete" label={tr.dayActDelete} onPress={() => setConfirmDelete(true)} disabled={busy} />
          <Btn label={tr.cancel} onPress={onDone} disabled={busy} />
        </View>
      )}
    </SheetBody>
  );
}

function ClearRangeEditor({ day, sources, tr, units: u, onDone, showUndo }: {
  day: Date; sources: readonly SessionSource[]; tr: Tr; units: Units; onDone: () => void;
  showUndo?: ShowUndo;
}) {
  const { t } = useDSTheme();
  const { notifyTimeDataChanged } = useTimerContext();
  const write = useUndoableWrite(tr, showUndo, sources);
  const [from, setFrom] = useState('00:00');
  const [to, setTo] = useState('08:00');
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const fromMin = parseClock(from);
  // «24:00» — кінець доби (parseClock його не приймає).
  const toMin = to.trim() === '24:00' ? 24 * 60 : parseClock(to);
  const rangeError = fromMin === null || toMin === null ? tr.dayActErrInvalid
    : toMin <= fromMin ? tr.dayActClearErrRange : null;
  const summary = useMemo(() => {
    if (rangeError || fromMin === null || toMin === null) return null;
    return clearRange(sources, dayMinuteToMs(day, fromMin), dayMinuteToMs(day, toMin));
  }, [sources, day, fromMin, toMin, rangeError]);

  const nowPreset = () => {
    const n = new Date();
    setFrom('00:00');
    setTo(clockText(n.getHours() * 60 + n.getMinutes()));
  };

  const apply = async () => {
    if (!summary || !summary.sessions) return;
    setBusy(true);
    setSaveError(null);
    try {
      await write(summary.changes, tr.uxDayActRangeCleared);
      onDone();
    } catch (e) {
      if (__DEV__) console.warn('[day-activity] очищення не вдалося:', e);
      notifyTimeDataChanged({ tasks: true, meetings: true, timeEntries: true });
      setSaveError(tr.dayActErrSave);
      setBusy(false);
    }
  };

  return (
    <SheetBody title={tr.dayActClear}>
      <Text style={[st.body, { color: t.text.secondary }]}>{tr.dayActClearHint}</Text>
      <View style={[st.row, { marginTop: 12 }]}>
        <Btn testID="day-activity-preset-8" label={tr.dayActClearPreset8} onPress={() => { setFrom('00:00'); setTo('08:00'); }} />
        <Btn testID="day-activity-preset-now" label={tr.dayActClearPresetNow} onPress={nowPreset} />
      </View>
      <View style={[st.row, { marginTop: 8 }]}>
        <Field testID="day-activity-clear-from" label={tr.dayActClearFrom} value={from} onChange={setFrom} placeholder="00:00" />
        <Field testID="day-activity-clear-to" label={tr.dayActClearTo} value={to} onChange={setTo} placeholder="08:00" />
      </View>
      <ErrorText text={rangeError ?? saveError} />
      {summary && (
        <Text testID="day-activity-clear-summary" style={[st.body, { color: t.text.primary, marginTop: 10 }]}>
          {summary.sessions
            ? tr.dayActClearSummary
              .replace('{n}', String(summary.sessions))
              .replace('{time}', formatDuration(Math.max(60, Math.round(summary.removedSeconds / 60) * 60), u))
            : tr.dayActClearNone}
        </Text>
      )}
      <View style={st.actions}>
        <Btn
          testID="day-activity-clear-apply"
          kind="danger"
          label={tr.dayActClearApply}
          onPress={() => { void apply(); }}
          disabled={busy || !summary?.sessions}
        />
        <Btn label={tr.cancel} onPress={onDone} disabled={busy} />
      </View>
    </SheetBody>
  );
}

const st = StyleSheet.create({
  sheet:   { borderRadius: 24, padding: 20, paddingBottom: 28, overflow: 'hidden' },
  title:   { fontSize: 20, lineHeight: 26, fontFamily: fontFamily.semibold, marginBottom: 4 },
  caption: { fontSize: 13, fontFamily: fontFamily.medium, marginBottom: 4 },
  group:   { fontSize: 14, fontFamily: fontFamily.semibold, marginTop: 14, marginBottom: 4 },
  label:   { fontSize: 12, fontFamily: fontFamily.medium },
  body:    { fontSize: 14, lineHeight: 20, fontFamily: fontFamily.regular },
  row:     { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  input:   { minHeight: 44, borderRadius: radius.control, paddingHorizontal: 14, fontSize: 16, fontFamily: fontFamily.medium, fontVariant: ['tabular-nums'] },
  btn:     { minHeight: 48, minWidth: 44, borderRadius: radius.pill, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', flexGrow: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 },
  confirm: { borderRadius: radius.nested, padding: 14, marginTop: 16 },
  error:   { fontSize: 13, fontFamily: fontFamily.medium, marginTop: 8 },
  steps:   { flexDirection: 'row', gap: 8, marginTop: 8 },
  step:    { minHeight: 44, minWidth: 52, flexGrow: 1, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  dayChip: { minHeight: 44, borderRadius: radius.pill, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
});
