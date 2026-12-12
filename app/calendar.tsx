/**
 * app/calendar.tsx — «Календар» (замінив «Наради»).
 *
 * Одна сітка на все заплановане:
 *   • зустрічі — особисті й проєктні, повтори розгорнуті, імпорт Google Calendar;
 *   • позначки завдань з дедлайном — особисті й проєктні (виконані приглушені,
 *     їх можна сховати фільтром);
 *   • АКТИВНІ (не закриті) спринти моїх проєктів із датами — смуги кольору
 *     проєкту; спринти без дат не малюються, а підказують «вкажіть дати».
 *
 * Види: Місяць / Тиждень / День. Телефон стартує з місяця (крапки + список
 * обраного дня під сіткою); планшет (≥600pt) — з тижня з погодинною сіткою.
 *
 * Планшет (не compact) — три зони Layout System v2.4 (ZoneLayout):
 *   • статична (вікно ≥1280, CalendarStaticPane) — міні-місяць (крім виду
 *     «Місяць») і список обраного дня лише для читання;
 *   • головна — шапка, панель виду й сітка; FAB «+» у правому нижньому куті,
 *     три крапки панелей під нею;
 *   • динамічна — деталі події праворуч після вибору (✕ закриває), а де
 *     панель не вміщається — нижній аркуш.
 *   Коли статичної зони поруч немає, список дня стоїть під місячною сіткою,
 *   а тап по дню в «Тижні» відкриває «День» — як і раніше.
 * Телефон (compact) — без змін: DetailPane-аркуш, FAB, список під сіткою.
 *
 * «+» (один: FAB) питає, що
 * створити — Зустріч чи Завдання — і підставляє обраний день (і годину, якщо
 * тапнули слот сітки). Завдання створюється тут же, аркушем поверх
 * календаря (CalendarTaskCreate — та сама коротка форма TaskQuickCreate, що й
 * на «Завданнях»), тож після збереження людина лишається в календарі.
 * Перетягування: у «Дні»/«Тижні» з погодинною сіткою — довге натискання на
 * нараду й тягнути (крок 30 хв, між днями тижня), з тостом «Скасувати».
 * «Перенести» (картка дня, деталь) — пресети без форми й «Інша дата…».
 * Екземпляр повтору переноситься лише сам (виняток серії).
 *
 * Лупа в шапці — пошук по зустрічах (разом з історією) і завданнях.
 * Список дня у статичній зоні планшета — лише для читання.
 *
 * Старий маршрут /meetings лишився редиректом сюди (app/meetings.tsx).
 */
import { useAndroidNavInset } from '@/hooks/use-android-nav-inset';
import { Audio as AVAudio } from 'expo-av';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CalendarToolbar } from '@/components/calendar/CalendarToolbar';
import {
  activeSprints, bucketMeetings, bucketTasks, deadlineIsoForKey, defaultCalendarView, keyToDate,
  mergeCalendarProjects, monthMatrix, periodTitle, PERSONAL_FILTER, shiftAnchor, sprintsOnDay, taskDeadlineKey, viewRange,
  type CalendarProject, type CalendarView, type ProjectFilter, type SprintBar,
} from '@/components/calendar/calendarModel';
import { CalendarSearch } from '@/components/calendar/CalendarSearch';
import { CalendarTaskCreate } from '@/components/calendar/CalendarTaskCreate';
import { CreateChooser } from '@/components/calendar/CreateChooser';
import { DayAgenda } from '@/components/calendar/DayAgenda';
import { GoogleCalendarSheet } from '@/components/calendar/GoogleCalendarSheet';
import { MonthGrid } from '@/components/calendar/MonthGrid';
import { PERSONAL_TASK_COLOR, useCalendarColors } from '@/components/calendar/palette';
import { RecordingModal } from '@/components/calendar/RecordingModal';
import { RescheduleSheet, slotLabel } from '@/components/calendar/RescheduleSheet';
import { TimeGrid } from '@/components/calendar/TimeGrid';
import { useGoogleCalendarSync } from '@/components/calendar/useGoogleCalendarSync';
import { isTrashedMeeting, restoredMeeting } from '@/utils/googleCalendar';
import { CalendarStaticPane } from '@/components/calendar/CalendarStaticPane';
import { useCalendarZoneStrings } from '@/components/calendar/calendarZoneStrings';
import { setZonePrefs, useZonePrefs, ZoneLayout, zoneWidths, type ZonePanel } from '@/components/layout-zones';
import { WeekStrip } from '@/components/calendar/WeekStrip';
import { MeetingDetailBody, MeetingDetailHeader } from '@/components/meetings/MeetingDetail';
import { openRecordMove, RECORD_MOVE_AFTER_CLOSE_MS } from '@/components/shared/RecordMoveSheet';
import { useInPlaceProjectTask } from '@/components/projects/ProjectTaskSheet';
import { DetailPane } from '@/components/shared/DetailPane';
import { MEETING_COLORS, MeetingFormSheet, type MeetingFormData } from '@/components/shared/MeetingFormSheet';
import { HeaderButton } from '@/components/shared/ScreenHeader';
import { useUndoToast } from '@/components/shared/UndoToast';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { fontFamily, radius, shadow } from '@/constants/theme';
import { dsTokens } from '@/hooks/use-ds';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useProjectRole } from '@/hooks/use-project-role';
import { useProjectRoles } from '@/hooks/use-project-roles';
import { useProjectIntegrations } from '@/hooks/use-project-integrations';
import { isWsTaskVisibleIn } from '@/utils/integrationDisplay';
import { useResponsive, useScreenWidth } from '@/hooks/use-responsive';
import { useStorageRefresh } from '@/hooks/use-storage-refresh';
import { useClients } from '@/hooks/use-clients';
import { withClientId } from '@/utils/clients';
import { useTodayKey } from '@/hooks/use-today-key';
import { setAdvertisingRecording } from '@/store/advertising-safety';
import { useAuth } from '@/store/auth';
import { useI18n } from '@/store/i18n';
import { cancelMeetingNotification, scheduleMeetingNotification } from '@/store/notifications';
import { loadData } from '@/store/storage';
import { updateSynced } from '@/store/synced-storage';
import { useTimerContext } from '@/store/timer-context';
import {
  expandMeetings, findTimerForMeeting, meetingProject, pickMeetingInstanceToOpen, resolveOriginalMeeting,
  withMeetingProject, withMeetingRecording, type Meeting,
} from '@/utils/meetings';
import {
  occurrenceDateOf, rescheduleMeeting, restoreMeetingSchedule, scheduleSnapshot, type MeetingScheduleSnapshot, type MeetingSlot,
} from '@/utils/meetingReschedule';
import type { Sprint } from '@/utils/sprintUtils';
import { isTaskDoneByType, type TaskStatusColumn } from '@/utils/taskStatuses';
import type { Task } from '@/utils/taskUtils';
import { KpiCounter, MeshBackground } from '@/components/ds';
import { AppHeader } from '@/components/shared/AppHeader';

/** Мінімум локального проєкту: чип, поле «Проєкт» форми, фільтр, колір смуг. */
interface LocalProject { id: string; name: string; color: string; archivedAt?: string; clientId?: string | null }
interface ProjectSummaryLite { id: string; name: string; color: string; archived_at?: string | null }

/** Що й куди створюємо з «+»: день завжди, година — якщо тапнули слот. */
interface CreateTarget { day: string; time?: string }

const DATA_KEYS = ['meetings', 'projects', 'workspace_projects', 'tasks', 'sprints', 'task_statuses'] as const;

export default function CalendarScreen() {
  const isDark = useColorScheme() === 'dark';
  const c = useCalendarColors(isDark);
  const navInset = useAndroidNavInset();
  // Задача ПРОЄКТУ відкривається тут же, карткою проєкту — не в особистому редакторі.
  const { openProjectTask, projectTaskSheet } = useInPlaceProjectTask(isDark);
  const router = useRouter();
  const { tr, lang } = useI18n();
  const locale = lang === 'uk' ? 'uk-UA' : 'en-US';
  const { isWide, height, width } = useResponsive();
  const screenWidth = useScreenWidth();
  const zs = useCalendarZoneStrings();
  // Видимість зон планшета — звичка пристрою (layout_zones_prefs_v1), як у «Завдань».
  const zonePrefs = useZonePrefs('calendar');
  const toggleZonePanel = useCallback((panel: ZonePanel) => {
    setZonePrefs('calendar', panel === 'static' ? { static: !zonePrefs.static } : { dynamic: !zonePrefs.dynamic });
  }, [zonePrefs.static, zonePrefs.dynamic]);
  const { user } = useAuth();
  const myUserId = user?.id !== undefined && user?.id !== null ? String(user.id) : null;
  const roles = useProjectRoles();
  const todayKey = useTodayKey();
  const detailScrollRef = useRef<ScrollView | null>(null);

  // `?open=<id>` — deep link ftrackingapp://meeting/{id} / тап по сповіщенню;
  // `?date=YYYY-MM-DD` — відкрити на дні; `?view=` — вид;
  // `?create=meeting[&date=]` — одразу форма нової події (iOS-віджет «Додати подію»).
  const params = useLocalSearchParams<{ open?: string; date?: string; view?: string; create?: string; gcal?: string }>();

  const { activeTimers, startMeetingTimer, stopTimer, meetingsRevision } = useTimerContext();

  // ─── Дані ─────────────────────────────────────────────────────────────────
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [localProjects, setLocalProjects] = useState<LocalProject[]>([]);
  const [summaries, setSummaries] = useState<ProjectSummaryLite[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [statuses, setStatuses] = useState<TaskStatusColumn[]>([]);

  const reloadKey = useCallback(async (key: string) => {
    switch (key) {
      case 'meetings': setMeetings(await loadData<Meeting[]>('meetings', [])); break;
      case 'projects': setLocalProjects(await loadData<LocalProject[]>('projects', [])); break;
      case 'workspace_projects': setSummaries(await loadData<ProjectSummaryLite[]>('workspace_projects', [])); break;
      case 'tasks': setTasks(await loadData<Task[]>('tasks', [])); break;
      case 'sprints': setSprints(await loadData<Sprint[]>('sprints', [])); break;
      case 'task_statuses': setStatuses(await loadData<TaskStatusColumn[]>('task_statuses', [])); break;
    }
  }, []);

  // Дані читаються ОДИН раз (перший фокус), далі — лише змінені ключі
  // (патерн «Сьогодні»). Раніше кожне повернення (напр. з картки завдання)
  // перечитувало всі шість ключів і заново розгортало повтори на 3 роки,
  // хоча підписка нижче вже тримала стан актуальним.
  const gcalRef = useRef<{ syncOnOpen: () => void } | null>(null);
  const focusedRef = useRef(false);
  const firstLoadDone = useRef(false);
  const dirtyKeys = useRef(new Set<string>());
  useFocusEffect(useCallback(() => {
    focusedRef.current = true;
    if (!firstLoadDone.current) {
      firstLoadDone.current = true;
      dirtyKeys.current.clear();
      Promise.all(DATA_KEYS.map(k => reloadKey(k)))
        .then(() => setInitialized(true))
        .catch(e => { if (__DEV__) console.warn('[calendar] завантаження не вдалося:', e); });
    } else if (dirtyKeys.current.size > 0) {
      const keys = [...dirtyKeys.current];
      dirtyKeys.current.clear();
      Promise.all(keys.map(k => reloadKey(k)))
        .catch(e => { if (__DEV__) console.warn('[calendar] перечитування не вдалося:', e); });
    }
    // Google Calendar: статус + тихий синк на кожному відкритті екрана.
    gcalRef.current?.syncOnOpen();
    return () => { focusedRef.current = false; };
  }, [reloadKey]));

  // Записи повз екран (синк, «Завдання», таймер) — перечитуємо лише ключ,
  // що змінився: у фокусі одразу, у фоні — позначаємо брудним до фокуса.
  const onKeyChanged = useCallback((key: string) => {
    if (focusedRef.current) return reloadKey(key);
    dirtyKeys.current.add(key);
  }, [reloadKey]);
  const trackWrite = useStorageRefresh(DATA_KEYS, onKeyChanged);

  // Усі записи 'meetings' — READ-MODIFY-WRITE по черзі (saveSynced дифає
  // масив зі сховищем: будь-який id, якого бракує, поїхав би як DELETE).
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());
  const mutateMeetings = useCallback((mutate: (list: Meeting[]) => Meeting[]) => {
    if (!initialized) return;
    writeQueueRef.current = writeQueueRef.current
      .then(() => trackWrite(async () => {
        setMeetings(await updateSynced<Meeting>('meetings', mutate));
      }, ['meetings']))
      .catch(e => { if (__DEV__) console.warn('[calendar] збереження зустрічей не вдалося:', e); });
  }, [initialized, trackWrite]);

  // Стоп таймера дописує сесію в 'meetings' повз наш стан. Ревізію, яка
  // вже була на момент монтування, пропускаємо: перше завантаження й так
  // свіже (інакше кожне відкриття читало б 'meetings' двічі).
  const handledMeetingsRev = useRef(meetingsRevision);
  useEffect(() => {
    if (!initialized || meetingsRevision === handledMeetingsRev.current) return;
    handledMeetingsRev.current = meetingsRevision;
    loadData<Meeting[]>('meetings', []).then(setMeetings).catch(e => {
      if (__DEV__) console.warn('[calendar] перечитування після стопу не вдалось:', e);
    });
  }, [meetingsRevision, initialized]);

  const gcal = useGoogleCalendarSync();
  gcalRef.current = gcal;
  const [showGcalSheet, setShowGcalSheet] = useState(false);
  // Повернення з Google посиланням (app/integrations/google.tsx → ?gcal=…).
  useEffect(() => { if (params.gcal) setShowGcalSheet(true); }, [params.gcal]);
  const gcalTrash = useMemo(() => meetings.filter(isTrashedMeeting), [meetings]);
  const restoreLocalMeeting = useCallback((m: Meeting) => {
    mutateMeetings(list => list.map(x => (x.id === m.id ? restoredMeeting(x) : x)));
  }, [mutateMeetings]);
  const gcalConn = gcal.status?.connection ?? null;
  const gcalAttention = !!gcalConn && (gcalConn.conflicts > 0 || gcalConn.needs_setup || gcalConn.state === 'attention' || gcalConn.error_code === 'reauth_required');

  // ─── Вид і фільтри ────────────────────────────────────────────────────────
  const initialView = (['month', 'week', 'day'] as const).find(v => v === params.view);
  const [view, setViewState] = useState<CalendarView>(() => initialView ?? defaultCalendarView(isWide));
  // Поки людина сама не обрала вид, він іде за шириною (поворот планшета,
  // Split View): тиждень на широкому, місяць на вузькому.
  const viewChosenRef = useRef(Boolean(initialView));
  useEffect(() => {
    if (!viewChosenRef.current) setViewState(defaultCalendarView(isWide));
  }, [isWide]);
  const setView = useCallback((v: CalendarView) => { viewChosenRef.current = true; setViewState(v); }, []);

  const [anchor, setAnchor] = useState<string>(() =>
    typeof params.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : todayKey);
  // Повторний перехід сюди з `?date=` (з іншого екрана) — на той день.
  useEffect(() => {
    if (typeof params.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(params.date)) {
      setAnchor(params.date);
      router.setParams({ date: '' });
    }
  }, [params.date, router]);
  const [filter, setFilter] = useState<ProjectFilter>(null);
  const [showDone, setShowDone] = useState(true);
  // Рішення власника: типово показуємо ВСІ завдання з дедлайном у моїх
  // проєктах; «Лише мої» — фільтр, який вмикають самі.
  const [onlyMine, setOnlyMine] = useState(false);

  const projects = useMemo(() => mergeCalendarProjects(localProjects, summaries), [localProjects, summaries]);
  const projectMap = useMemo(() => new Map(projects.map(p => [p.id, p] as const)), [projects]);
  // Фільтр на проєкт, якого вже немає (архівували) — назад на «Усі».
  useEffect(() => {
    if (filter && filter !== PERSONAL_FILTER && initialized && !projectMap.has(filter)) setFilter(null);
  }, [filter, projectMap, initialized]);

  // ─── Обчислене ────────────────────────────────────────────────────────────
  const range = useMemo(() => viewRange(view, anchor), [view, anchor]);

  // Широке вікно розгортання — як було в «Нарадах»: `?open=` і вибрана
  // деталь мусять знаходити екземпляр і поза показаним періодом.
  const expandedMeetings = useMemo(() => {
    const now = new Date();
    const past = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
    const future = new Date(now.getFullYear() + 2, now.getMonth(), now.getDate());
    return expandMeetings(meetings, past, future);
  }, [meetings]);

  const meetingsByDay = useMemo(() => bucketMeetings(expandedMeetings, filter), [expandedMeetings, filter]);
  const markedDays = useMemo(() => new Set(Object.keys(meetingsByDay)), [meetingsByDay]);

  const isDone = useCallback((t: Task) => isTaskDoneByType(t, statuses), [statuses]);
  // worksection-2way §I4: WS-задачі дзеркала з `showInCalendar=false` у
  // Календарі не показуються.
  const integrations = useProjectIntegrations();
  const tasksByDay = useMemo(() => bucketTasks(tasks.filter(t => isWsTaskVisibleIn(t, 'calendar', integrations)), {
    filter, showDone, onlyMine, myUserId, roles, isDone, projects: projectMap, personalColor: PERSONAL_TASK_COLOR,
  }), [tasks, filter, showDone, onlyMine, myUserId, roles, isDone, projectMap, integrations]);

  const [undatedDismissed, setUndatedDismissed] = useState(false);
  const { bars: sprintBars, undated } = useMemo(
    () => activeSprints(sprints, projectMap, filter),
    [sprints, projectMap, filter],
  );

  // Omni KPI шапки — з тих самих кошиків, що малює сітка: зустрічі й
  // завдання показаного періоду (місяць — лише його власні дні) і сьогодні.
  const periodStats = useMemo(() => {
    const month = keyToDate(anchor).getMonth();
    const days = view === 'month' ? range.days.filter(day => keyToDate(day).getMonth() === month) : range.days;
    let periodMeetings = 0;
    let periodTasks = 0;
    for (const day of days) {
      periodMeetings += meetingsByDay[day]?.length ?? 0;
      periodTasks += tasksByDay[day]?.length ?? 0;
    }
    const today = (meetingsByDay[todayKey]?.length ?? 0) + (tasksByDay[todayKey]?.length ?? 0);
    return { periodMeetings, periodTasks, today };
  }, [view, anchor, range, meetingsByDay, tasksByDay, todayKey]);

  const title = useMemo(() => periodTitle(view, anchor, tr), [view, anchor, tr]);
  const anchorDate = keyToDate(anchor);
  const monthRows = useMemo(() => monthMatrix(anchorDate.getFullYear(), anchorDate.getMonth()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [anchor]);

  const isCurrentPeriod = todayKey >= range.start && todayKey <= range.end
    && (view !== 'month' || keyToDate(todayKey).getMonth() === anchorDate.getMonth());

  const dayTitle = useCallback((day: string) => {
    if (day === todayKey) return tr.today;
    const d = keyToDate(day);
    return `${tr.weekdaysFull[(d.getDay() + 6) % 7]}, ${d.getDate()} ${tr.monthsGenitive[d.getMonth()]}`;
  }, [todayKey, tr]);

  // ─── Деталь зустрічі ──────────────────────────────────────────────────────
  // Ключ РОЗГОРНУТОГО екземпляра, а не сам обʼєкт: колонка лишається
  // відкритою під час редагування, і знімок показував би вчорашні дані.
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const selectedMtg = useMemo(
    () => (selectedKey ? expandedMeetings.find(m => m.id === selectedKey) ?? null : null),
    [selectedKey, expandedMeetings],
  );
  const resolveOrig = useCallback((m: Meeting) => resolveOriginalMeeting(m, meetings), [meetings]);
  const projectOf = useCallback((m: Meeting) => meetingProject(m, projects), [projects]);

  useEffect(() => {
    if (!params.open || !initialized) return;
    const target = pickMeetingInstanceToOpen(expandedMeetings, String(params.open), todayKey);
    if (target) {
      setAnchor(target.date);
      setSelectedKey(target.id);
    }
    router.setParams({ open: '' });
    // Реагуємо лише на прихід параметра після завантаження.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.open, initialized, router]);

  // ─── Форма зустрічі ───────────────────────────────────────────────────────
  const [showForm, setShowForm] = useState(false);
  const [formInitial, setFormInitial] = useState<MeetingFormData | null>(null);
  const [formPresetDate, setFormPresetDate] = useState<string | undefined>(undefined);
  // Форма правок ОДНОГО екземпляра серії («Лише цю»): збереження пише
  // виняток recurrenceOverrides[occDate], а не міняє всю серію (ST-MTG-07).
  const [formOccurrence, setFormOccurrence] = useState<{ instance: Meeting; origId: string; occDate: string } | null>(null);
  const formProjectRole = useProjectRole(formInitial?.projectId);
  const { clients } = useClients();
  const presetProjectId = filter && filter !== PERSONAL_FILTER ? filter : undefined;

  const openAddMeeting = useCallback((target: CreateTarget) => {
    setFormOccurrence(null);
    if (target.time) {
      // Без id форма вважає запис новим, але бере дату й час звідси.
      setFormInitial({ title: '', date: target.day, time: target.time, durationMinutes: 60, color: MEETING_COLORS[0], projectId: presetProjectId });
      setFormPresetDate(undefined);
    } else {
      setFormInitial(null);
      setFormPresetDate(target.day);
    }
    setShowForm(true);
  }, [presetProjectId]);

  const openEdit = useCallback((m: Meeting) => {
    setFormOccurrence(null);
    setFormInitial({ id: m.id, title: m.title, date: m.date, time: m.time, durationMinutes: m.durationMinutes,
      location: m.location, link: m.link, notes: m.notes, color: m.color, recurrence: m.recurrence,
      projectId: m.projectId, clientId: m.clientId });
    setFormPresetDate(undefined);
    setShowForm(true);
  }, []);

  /** Форма лише для одного екземпляра серії: дата/час — цього екземпляра, без повтору. */
  const openEditOccurrence = useCallback((instance: Meeting, orig: Meeting, occDate: string) => {
    setFormOccurrence({ instance, origId: orig.id, occDate });
    setFormInitial({ id: orig.id, title: instance.title, date: instance.date, time: instance.time,
      durationMinutes: instance.durationMinutes, location: instance.location, link: instance.link,
      notes: instance.notes, color: instance.color, projectId: orig.projectId, clientId: orig.clientId });
    setFormPresetDate(undefined);
    setShowForm(true);
  }, []);

  /** Первісна дата екземпляра, якщо це екземпляр серії повтору; інакше null. */
  const seriesOccurrence = useCallback((instance: Meeting): { orig: Meeting; occDate: string } | null => {
    const orig = resolveOrig(instance);
    if (!instance._origId || !orig.recurrence) return null;
    const occDate = occurrenceDateOf(instance);
    return occDate ? { orig, occDate } : null;
  }, [resolveOrig]);

  /**
   * «Редагувати» з деталі/рядка. Для екземпляра серії спершу питаємо
   * «Лише цю / Усі» (ST-MTG-07). `run` відкриває форму (напр. через
   * openOverDetail, щоб аркуш деталі встиг закритись).
   */
  const editMeetingInstance = useCallback((instance: Meeting, run: (open: () => void) => void = f => f()) => {
    const occ = seriesOccurrence(instance);
    if (!occ) { run(() => openEdit(resolveOrig(instance))); return; }
    Alert.alert(tr.uxCalScopeEditTitle, `«${instance.title}»`, [
      { text: tr.uxCalScopeOnlyThis, onPress: () => run(() => openEditOccurrence(instance, occ.orig, occ.occDate)) },
      { text: tr.uxCalScopeAll, onPress: () => run(() => openEdit(occ.orig)) },
      { text: tr.cancel, style: 'cancel' },
    ]);
  }, [seriesOccurrence, openEdit, openEditOccurrence, resolveOrig, tr]);

  const handleFormSave = useCallback((data: MeetingFormData) => {
    let savedId: string;
    const occ = formOccurrence;
    if (occ && data.id === occ.origId) {
      // «Лише цю»: зміна лише розкладу → виняток із датою/часом; будь-яка
      // інша правка → екземпляр у серії скасовується, а поруч стає окрема
      // зустріч з новими даними (у винятку інших полів немає).
      const base = meetings.find(m => m.id === occ.origId);
      if (!base) { setFormOccurrence(null); setShowForm(false); return; }
      // Форма віддає обрізані значення — порівнюємо з так само обрізаними.
      const same = (x?: string, y?: string) => (x ?? '').trim() === (y ?? '').trim();
      const scheduleOnly = !data.recurrence
        && same(data.title, base.title) && same(data.location, base.location)
        && same(data.link, base.link) && same(data.notes, base.notes)
        && data.color === base.color && (data.projectId ?? '') === (base.projectId ?? '')
        && (data.projectId ? true : (data.clientId ?? '') === (base.clientId ?? ''));
      if (scheduleOnly) {
        mutateMeetings(list => rescheduleMeeting(list, occ.instance, { date: data.date, time: data.time, durationMinutes: data.durationMinutes }));
      } else {
        const detachedId = Date.now().toString();
        const created = withClientId(withMeetingProject<Meeting>({ id: detachedId, title: data.title, date: data.date, time: data.time,
          durationMinutes: data.durationMinutes, location: data.location, link: data.link,
          notes: data.notes, color: data.color, recurrence: data.recurrence }, data.projectId), data.clientId);
        mutateMeetings(list => [
          ...list.map(m => (m.id !== occ.origId ? m : {
            ...m, recurrenceOverrides: { ...(m.recurrenceOverrides ?? {}), [occ.occDate]: { cancelled: true } },
          })),
          created,
        ]);
        if (!data.recurrence && data.time) scheduleMeetingNotification(detachedId, data.title, data.date, data.time);
      }
      setFormOccurrence(null);
      setAnchor(data.date);
      setShowForm(false);
      return;
    }
    if (data.id) {
      cancelMeetingNotification(data.id);
      const id = data.id;
      mutateMeetings(list => list.map(m => m.id !== id ? m : withClientId(withMeetingProject({
        ...m, title: data.title, date: data.date, time: data.time, durationMinutes: data.durationMinutes,
        location: data.location, link: data.link, notes: data.notes, color: data.color, recurrence: data.recurrence,
      }, data.projectId), data.clientId)));
      savedId = data.id;
    } else {
      savedId = Date.now().toString();
      const created = withClientId(withMeetingProject<Meeting>({ id: savedId, title: data.title, date: data.date, time: data.time,
        durationMinutes: data.durationMinutes, location: data.location, link: data.link,
        notes: data.notes, color: data.color, recurrence: data.recurrence }, data.projectId), data.clientId);
      mutateMeetings(list => [...list, created]);
    }
    if (!data.recurrence && data.time) scheduleMeetingNotification(savedId, data.title, data.date, data.time);
    setAnchor(data.date);
    setShowForm(false);
  }, [mutateMeetings, formOccurrence, meetings]);

  // `?create=meeting` — день береться з `?date=` у момент приходу параметра:
  // ефект вище одразу чистить `date`, а форму відкриваємо лише після
  // завантаження (зберегти подію до `initialized` не можна — mutateMeetings).
  const [pendingCreateDay, setPendingCreateDay] = useState<string | null>(null);
  // Один запит — одна форма, навіть якщо маршрут ще не встиг прибрати параметр.
  const createSeenRef = useRef(false);
  useEffect(() => {
    if (params.create !== 'meeting') { createSeenRef.current = false; return; }
    if (createSeenRef.current) return;
    createSeenRef.current = true;
    const day = typeof params.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : todayKey;
    setPendingCreateDay(day);
    router.setParams({ create: '' });
  }, [params.create, params.date, todayKey, router]);
  useEffect(() => {
    if (!pendingCreateDay || !initialized) return;
    setAnchor(pendingCreateDay);
    openAddMeeting({ day: pendingCreateDay });
    setPendingCreateDay(null);
  }, [pendingCreateDay, initialized, openAddMeeting]);

  // ─── «+»: що створити ─────────────────────────────────────────────────────
  const [createTarget, setCreateTarget] = useState<CreateTarget | null>(null);
  const openCreate = useCallback((target: CreateTarget) => setCreateTarget(target), []);
  const createSubtitle = createTarget ? `${dayTitle(createTarget.day)}${createTarget.time ? ` · ${createTarget.time}` : ''}` : '';

  // Модалка вибору закривається ДО відкриття наступного аркуша: два аркуші
  // в одному тіку лишають невидимий шар, що їсть дотики (NEW-02).
  const chooseMeeting = useCallback(() => {
    const target = createTarget;
    setCreateTarget(null);
    if (target) setTimeout(() => openAddMeeting(target), 300);
  }, [createTarget, openAddMeeting]);

  // Завдання — аркушем просто тут: після збереження людина лишається в
  // календарі, а не на екрані «Завдань».
  const [taskCreateDay, setTaskCreateDay] = useState<string | null>(null);
  const chooseTask = useCallback(() => {
    const target = createTarget;
    setCreateTarget(null);
    if (target) setTimeout(() => setTaskCreateDay(target.day), 300);
  }, [createTarget]);

  const createTask = useCallback((task: Task, openFull: boolean) => {
    setTaskCreateDay(null);
    // Доба дедлайну — локальна; голий `YYYY-MM-DD` — як є (C2).
    const deadlineKey = taskDeadlineKey(task);
    if (deadlineKey) setAnchor(deadlineKey);
    void trackWrite(async () => {
      setTasks(await updateSynced<Task>('tasks', list => [task, ...list.filter(t => t.id !== task.id)]));
    }, ['tasks'])
      .then(() => {
        if (openFull && !openProjectTask(task)) router.push({ pathname: '/(tabs)', params: { open: task.id } } as never);
      })
      .catch(e => { if (__DEV__) console.warn('[calendar] створення завдання не вдалося:', e); });
  }, [trackWrite, router, openProjectTask]);

  // ─── Пошук ────────────────────────────────────────────────────────────────
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const closeSearch = useCallback(() => { setSearchOpen(false); setSearchQuery(''); }, []);

  // ─── Навігація ────────────────────────────────────────────────────────────
  const goPrev = useCallback(() => setAnchor(a => shiftAnchor(view, a, -1)), [view]);
  const goNext = useCallback(() => setAnchor(a => shiftAnchor(view, a, 1)), [view]);
  const goToday = useCallback(() => setAnchor(todayKey), [todayKey]);

  const openTask = useCallback((task: Task) => {
    if (openProjectTask(task)) return;
    router.push({ pathname: '/(tabs)', params: { open: task.id } } as never);
  }, [router, openProjectTask]);

  const openSprint = useCallback((bar: SprintBar) => {
    router.push({ pathname: '/project/[id]/sprints', params: { id: bar.project.id } } as never);
  }, [router]);

  const openUndated = useCallback(() => {
    const first = undated[0];
    if (first) router.push({ pathname: '/project/[id]/sprints', params: { id: first.project.id } } as never);
  }, [undated, router]);

  const onMeetingPress = useCallback((m: Meeting) => setSelectedKey(m.id), []);
  const onSearchMeetingPress = useCallback((m: Meeting) => {
    setAnchor(m.date);
    setSelectedKey(m.id);
    setSearchOpen(false);
    setSearchQuery('');
  }, []);
  const onSlotPress = useCallback((day: string, hour: number) => {
    setAnchor(day);
    openCreate({ day, time: `${String(hour).padStart(2, '0')}:00` });
  }, [openCreate]);

  // ─── Таймер наради ────────────────────────────────────────────────────────
  const toggleMeetingTimer = useCallback(async (meeting: Meeting) => {
    const running = findTimerForMeeting(activeTimers, meeting.id);
    if (running) await stopTimer(running.id);
    else await startMeetingTimer({ id: meeting.id, title: meeting.title, projectId: meeting.projectId });
  }, [activeTimers, startMeetingTimer, stopTimer]);

  const runningMeetingIds = useMemo(
    () => new Set(activeTimers.map(t => t.meetingId).filter(Boolean) as string[]),
    [activeTimers],
  );

  // ─── Аудіозапис ───────────────────────────────────────────────────────────
  const [recordingMtgId, setRecordingMtgId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingStartedAt, setRecordingStartedAt] = useState<number | null>(null);
  const [playingUri, setPlayingUri] = useState<string | null>(null);
  const recordingRef = useRef<any>(null);
  const soundRef = useRef<any>(null);

  const startRecording = useCallback(async (mtgId: string) => {
    if (!AVAudio) { Alert.alert(tr.calRecPkgTitle, tr.calRecPkgBody); return; }
    try {
      const { granted } = await AVAudio.requestPermissionsAsync();
      if (!granted) { Alert.alert(tr.calRecNoPermTitle, tr.calRecNoPermBody); return; }
      await AVAudio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await AVAudio.Recording.createAsync(AVAudio.RecordingOptionsPresets.HIGH_QUALITY);
      recordingRef.current = recording;
      setAdvertisingRecording(true);
      setRecordingMtgId(mtgId);
      setIsRecording(true);
      setRecordingStartedAt(Date.now());
    } catch (e: any) {
      if (__DEV__) console.warn('[record] start error:', e);
      Alert.alert(tr.calRecErrorTitle, e?.message);
    }
  }, [tr]);

  const stopRecording = useCallback(async () => {
    if (!recordingRef.current) return;
    try {
      await recordingRef.current.stopAndUnloadAsync();
      await AVAudio.setAudioModeAsync({ allowsRecordingIOS: false });
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;
      setAdvertisingRecording(false);
      setIsRecording(false);
      setRecordingStartedAt(null);
      // recordingMtgId — завжди id ОРИГІНАЛУ (не розбирати: `gcal_<eventId>`).
      if (uri && recordingMtgId) {
        const origId = recordingMtgId;
        mutateMeetings(fresh => withMeetingRecording(fresh, origId, uri));
      }
      setRecordingMtgId(null);
    } catch (e: any) {
      setRecordingStartedAt(null);
      if (__DEV__) console.warn('[record] stop error:', e);
    }
  }, [recordingMtgId, mutateMeetings]);

  const playRecording = useCallback(async (uri: string) => {
    if (!AVAudio) return;
    try {
      if (soundRef.current) { await soundRef.current.unloadAsync(); soundRef.current = null; setPlayingUri(null); }
      if (playingUri === uri) return;
      const { sound } = await AVAudio.Sound.createAsync({ uri });
      soundRef.current = sound;
      setPlayingUri(uri);
      await sound.playAsync();
      sound.setOnPlaybackStatusUpdate((status: any) => {
        if (status.didJustFinish) { setPlayingUri(null); sound.unloadAsync(); soundRef.current = null; }
      });
    } catch (e: any) {
      if (__DEV__) console.warn('[record] play error:', e);
    }
  }, [playingUri]);

  const deleteRecording = useCallback((mtgId: string, uri: string) => {
    Alert.alert(tr.calRecDeleteTitle, '', [
      { text: tr.cancel, style: 'cancel' },
      { text: tr.delete, style: 'destructive', onPress: () => {
        mutateMeetings(fresh => fresh.map(m => m.id === mtgId
          ? { ...m, recordings: (m.recordings ?? []).filter(r => r !== uri) }
          : m));
      }},
    ]);
  }, [mutateMeetings, tr]);

  useEffect(() => () => {
    setAdvertisingRecording(false);
    recordingRef.current?.stopAndUnloadAsync().catch(() => {});
    soundRef.current?.unloadAsync().catch(() => {});
  }, []);

  const onMeetingRecord = useCallback((m: Meeting) => setRecordingMtgId(resolveOrig(m).id), [resolveOrig]);

  // ─── «Перенести» і перетягування ─────────────────────────────────────────
  // Обидва шляхи сходяться тут: перенос (екземпляр повтору — лише він,
  // через виняток серії) + тост «Скасувати», що повертає ЛИШЕ розклад.
  const { show: showUndo, element: undoElement, visible: undoVisible } = useUndoToast(false);

  // ─── Видалення ────────────────────────────────────────────────────────────
  // Підтвердження називає зустріч і час; після видалення — тост «Скасувати»
  // (NAT-IPH-CAL-11). Екземпляр серії питає «Лише цю / Усі» (ST-MTG-07).
  // `onDeleted` кличеться лише ПІСЛЯ підтвердження — форма не закривається
  // раніше за відповідь (ST-MTG-11).
  const deleteMeetingInstance = useCallback((
    instance: Meeting,
    opts: { scope?: 'one' | 'all'; onDeleted?: () => void } = {},
  ) => {
    const orig = resolveOrig(instance);
    const occ = opts.scope === 'all' ? null : seriesOccurrence(instance);
    const when = `${dayTitle(instance.date)}${instance.time ? ` · ${instance.time}` : ''}`;
    const body = `«${instance.title}»\n${when}`;

    const deleteAll = () => {
      const id = orig.id;
      cancelMeetingNotification(id);
      const box: { snap: Meeting | null } = { snap: null };
      // Зустріч, пов'язана з Google, іде в кошик (м'яке видалення): сервер
      // скасує подію в Google, а з кошика її можна відновити (аркуш Google).
      const at = new Date().toISOString();
      mutateMeetings(fresh => fresh.flatMap(m => {
        if (m.id !== id) return [m];
        box.snap = m;
        return m.integration?.provider === 'google' ? [{ ...m, deletedAt: at, deletedSource: 'flowi' }] : [];
      }));
      opts.onDeleted?.();
      showUndo(tr.uxCalMeetingDeleted, () => {
        const snap = box.snap;
        if (!snap) return;
        mutateMeetings(list => (list.some(m => m.id === snap.id)
          ? list.map(m => (m.id === snap.id ? snap : m))
          : [...list, snap]));
        if (!snap.recurrence && snap.time) scheduleMeetingNotification(snap.id, snap.title, snap.date, snap.time);
      });
    };

    const deleteOne = (occDate: string) => {
      const box: { snap: MeetingScheduleSnapshot | null } = { snap: null };
      mutateMeetings(list => list.map(m => {
        if (m.id !== orig.id) return m;
        box.snap = scheduleSnapshot(m);
        return { ...m, recurrenceOverrides: { ...(m.recurrenceOverrides ?? {}), [occDate]: { cancelled: true } } };
      }));
      opts.onDeleted?.();
      showUndo(tr.uxCalOccurrenceDeleted, () => {
        const snap = box.snap;
        if (snap) mutateMeetings(list => restoreMeetingSchedule(list, snap));
      });
    };

    if (occ && opts.scope === 'one') {
      Alert.alert(tr.calDeleteMeetingTitle, body, [
        { text: tr.cancel, style: 'cancel' },
        { text: tr.delete, style: 'destructive', onPress: () => deleteOne(occ.occDate) },
      ]);
    } else if (occ) {
      Alert.alert(tr.uxCalScopeDeleteTitle, body, [
        { text: tr.uxCalScopeOnlyThis, style: 'destructive', onPress: () => deleteOne(occ.occDate) },
        { text: tr.uxCalScopeAll, style: 'destructive', onPress: deleteAll },
        { text: tr.cancel, style: 'cancel' },
      ]);
    } else {
      Alert.alert(tr.calDeleteMeetingTitle, body, [
        { text: tr.cancel, style: 'cancel' },
        { text: tr.delete, style: 'destructive', onPress: deleteAll },
      ]);
    }
  }, [resolveOrig, seriesOccurrence, dayTitle, mutateMeetings, showUndo, tr]);
  // Рядок дня віддає саме екземпляр — для серії спитаємо «Лише цю / Усі».
  const onMeetingDelete = useCallback((m: Meeting) => deleteMeetingInstance(m), [deleteMeetingInstance]);
  const [rescheduleMtg, setRescheduleMtg] = useState<Meeting | null>(null);
  const applyReschedule = useCallback((instance: Meeting, target: MeetingSlot) => {
    if (instance.projectId && roles[instance.projectId] === 'viewer') return;
    const origId = instance._origId ?? instance.id;
    const single = !instance._origId;
    const box: { snap: MeetingScheduleSnapshot | null } = { snap: null };
    setRescheduleMtg(null);
    mutateMeetings(list => {
      const orig = list.find(m => m.id === origId);
      box.snap = orig ? scheduleSnapshot(orig) : null;
      return rescheduleMeeting(list, instance, target);
    });
    // Нагадування є лише в звичайної зустрічі (повтори їх не мають).
    const title = instance.title;
    if (single) {
      cancelMeetingNotification(origId);
      if (target.time) scheduleMeetingNotification(origId, title, target.date, target.time);
    }
    showUndo(tr.mtgRescheduledTo.replace('{when}', slotLabel(target, locale)), () => {
      const snap = box.snap;
      if (!snap) return;
      mutateMeetings(list => restoreMeetingSchedule(list, snap));
      if (single) {
        cancelMeetingNotification(origId);
        if (snap.time) scheduleMeetingNotification(origId, title, snap.date, snap.time);
      }
    });
  }, [mutateMeetings, showUndo, tr, locale, roles]);
  // Глядач проєкту зустріч не міняє (сервер відхилив би правку).
  const canRescheduleMeeting = useCallback((m: Meeting) => !m.projectId || roles[m.projectId] !== 'viewer', [roles]);
  const onMeetingReschedule = useCallback((m: Meeting) => {
    if (canRescheduleMeeting(m)) setRescheduleMtg(m);
  }, [canRescheduleMeeting]);
  const applyRescheduleFromSheet = useCallback((m: Meeting, target: MeetingSlot) => {
    applyReschedule(m, target);
    setAnchor(target.date);
  }, [applyReschedule]);

  // ─── Зони планшета (Layout System v2.4) ──────────────────────────────────
  // Телефон: isWide=false → статичної зони й панелі немає, усе як раніше.
  // Чи стоїть зона поруч, вирішують типові ширини (zoneWidths) — так само,
  // як вирішує сам ZoneLayout.
  const staticShown = zoneWidths({
    windowWidth: width, screenWidth, wide: isWide, wantStatic: zonePrefs.static, wantDynamic: !!selectedMtg && zonePrefs.dynamic,
  }).showStatic;
  const detailIsPanel = isWide && zoneWidths({
    windowWidth: width, screenWidth, wide: isWide, wantStatic: false, wantDynamic: true,
  }).dynamicMode === 'panel';
  const detailOpen = !!selectedMtg && (!isWide || zonePrefs.dynamic);
  // Вибір події при вимкненій панелі деталей вмикає її назад (як select у
  // useZoneState): інакше тап по зустрічі «нічого не робив» би.
  useEffect(() => {
    if (isWide && selectedKey && !zonePrefs.dynamic) setZonePrefs('calendar', { dynamic: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey, isWide]);

  // Аркуш деталі — модальний; iOS не покаже другу модалку, доки перша не
  // зникла. Панель праворуч нікуди не дівається.
  const openOverDetail = useCallback((run: () => void) => {
    if (detailIsPanel) { run(); return; }
    setSelectedKey(null);
    setTimeout(run, 300);
  }, [detailIsPanel]);

  const selectedOrig = selectedMtg ? resolveOrig(selectedMtg) : null;
  const selectedTimer = selectedOrig ? findTimerForMeeting(activeTimers, selectedOrig.id) : undefined;

  // ─── Список дня ───────────────────────────────────────────────────────────
  // `readOnly` — статична зона планшета: без кошика й мікрофона в рядках
  // (тап відкриває деталь, де ці дії й живуть) і без власного «+».
  const renderAgenda = (day: string, readOnly = false) => (
    <DayAgenda
      day={day}
      title={dayTitle(day)}
      tasks={tasksByDay[day] ?? []}
      meetings={meetingsByDay[day] ?? []}
      sprints={sprintsOnDay(sprintBars, day)}
      c={c}
      isDark={isDark}
      tr={tr}
      compactTitle={readOnly}
      selectedMeetingKey={selectedKey}
      runningMeetingIds={runningMeetingIds}
      meetingProject={projectOf}
      onTaskPress={openTask}
      onMeetingPress={onMeetingPress}
      onMeetingDelete={readOnly ? undefined : onMeetingDelete}
      onMeetingRecord={readOnly ? undefined : onMeetingRecord}
      onMeetingReschedule={readOnly ? undefined : onMeetingReschedule}
      onSprintPress={openSprint}
    />
  );

  // Підказка стоїть ПІД панеллю виду, поза прокруткою, з тими самими
  // відступами в усіх видах: у прокрутці тижня вона з'їжджала під панель, а
  // в «Дні» мала інший відступ, ніж сітка.
  // P2 аудиту 2026-10: на ландшафті iPad банер разом із шапкою й чипами
  // лишав сітці годин ледь половину висоти — тепер його можна сховати (до
  // кінця сеансу екрана), а сам він — один рядок.
  const undatedHint = undated.length > 0 && !searchOpen && !undatedDismissed ? (
    <View style={[st.hint, { backgroundColor: c.card, marginHorizontal: 16, paddingVertical: 0, paddingRight: 0 }]}>
      <TouchableOpacity
        testID="calendar-undated-hint"
        onPress={openUndated}
        accessibilityRole="button"
        accessibilityLabel={`${tr.calUndatedSprints} ${undated.length}. ${tr.calUndatedSprintsHint}`}
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 }}>
        <IconSymbol name="flag.checkered" size={14} color={c.sub} />
        <Text style={{ flex: 1, color: c.sub, fontSize: 12, fontFamily: fontFamily.semibold }} numberOfLines={1}>
          {tr.calUndatedSprints} {undated.length} · {tr.calUndatedSprintsHint}
        </Text>
        <IconSymbol name="chevron.right" size={12} color={c.sub} />
      </TouchableOpacity>
      <TouchableOpacity
        testID="calendar-undated-dismiss"
        onPress={() => setUndatedDismissed(true)}
        accessibilityRole="button"
        accessibilityLabel={tr.close}
        style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <IconSymbol name="xmark" size={12} color={c.sub} />
      </TouchableOpacity>
    </View>
  ) : null;

  // Список дня поруч (статична зона) — тоді під сіткою його не дублюємо.
  const showSideColumn = staticShown;
  const bottomPad = (Platform.OS === 'ios' ? 48 : 28) + navInset;

  let content: React.ReactNode;
  if (!initialized) {
    content = <ActivityIndicator style={{ marginTop: 40 }} color={c.accent} />;
  } else if (searchOpen) {
    content = (
      <CalendarSearch
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onClose={closeSearch}
        meetingsByDay={meetingsByDay}
        tasksByDay={tasksByDay}
        todayKey={todayKey}
        meetingProject={projectOf}
        onMeetingPress={onSearchMeetingPress}
        onTaskPress={openTask}
        isDark={isDark}
        c={c}
        tr={tr}
        bottomPad={bottomPad + 24}
      />
    );
  } else if (view === 'month') {
    content = (
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottomPad + (isWide ? 88 : 72) }}
        showsVerticalScrollIndicator={false}>
        {/* DS v2: сітка місяця — у білій картці на canvas. */}
        <View style={{ backgroundColor: c.card, borderRadius: radius.cardCompact, padding: 12 }}>
          <MonthGrid
            rows={monthRows}
            month={anchorDate.getMonth()}
            todayKey={todayKey}
            selectedKey={anchor}
            tasksByDay={tasksByDay}
            meetingsByDay={meetingsByDay}
            sprintBars={sprintBars}
            onSelectDay={setAnchor}
            mode={isWide ? 'labels' : 'dots'}
            c={c}
            tr={tr}
          />
        </View>
        {!showSideColumn ? <View style={{ marginTop: 20 }}>{renderAgenda(anchor)}</View> : null}
      </ScrollView>
    );
  } else if (view === 'week' && !isWide) {
    content = (
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottomPad + 72 }} showsVerticalScrollIndicator={false}>
        <WeekStrip
          days={range.days}
          todayKey={todayKey}
          selectedKey={anchor}
          tasksByDay={tasksByDay}
          meetingsByDay={meetingsByDay}
          sprintBars={sprintBars}
          onSelect={setAnchor}
          c={c}
          tr={tr}
        />
        <View style={{ marginTop: 16 }}>{renderAgenda(anchor)}</View>
      </ScrollView>
    );
  } else {
    content = (
      // Планшет: місце під трьома крапками панелей (PanelToggles) під сіткою.
      <View style={{ flex: 1, marginHorizontal: 16, marginBottom: isWide ? 64 : 12, backgroundColor: c.card, borderRadius: radius.cardCompact, overflow: 'hidden', paddingTop: 8, paddingRight: 4 }}>
        <TimeGrid
          days={range.days}
          todayKey={todayKey}
          selectedKey={anchor}
          tasksByDay={tasksByDay}
          meetingsByDay={meetingsByDay}
          sprintBars={sprintBars}
          selectedMeetingKey={selectedKey}
          onSelectDay={day => { setAnchor(day); if (view === 'week' && !showSideColumn) setView('day'); }}
          onMeetingPress={onMeetingPress}
          onTaskPress={openTask}
          onSlotPress={onSlotPress}
          onSprintPress={openSprint}
          onMeetingDrop={applyReschedule}
          canDragMeeting={canRescheduleMeeting}
          c={c}
          tr={tr}
        />
      </View>
    );
  }

  // Головна зона: шапка, панель виду, підказка й сітка. «+» — FAB у правому
  // нижньому куті головної на всіх розмірах (Layout System v2.4); на
  // планшеті він більше не стоїть у шапці.
  const mainColumn = (
    <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
      {/* Omni (DS v2.2): AppHeader = ScreenHeader + дзвіник і аватар
          (планшет — рядок інструментів із таймером), KPI — у шапці. */}
      <AppHeader
        title={tr.calendar}
        kpis={!searchOpen && initialized ? (
          <>
            <KpiCounter value={periodStats.today} label={tr.today} onPress={goToday} accessibilityLabel={`${tr.today}: ${periodStats.today}`} />
            <KpiCounter value={periodStats.periodMeetings} label={tr.calSectionMeetings} />
            <KpiCounter value={periodStats.periodTasks} label={tr.tasks} />
          </>
        ) : undefined}
        back={{
          onPress: () => router.back(),
          label: tr.back,
          color: c.sub,
          style: { backgroundColor: c.card, borderColor: 'transparent' },
        }}
        actions={
          <>
            <HeaderButton
              onPress={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
              accessibilityLabel={tr.calSearch}
              accessibilityState={{ expanded: searchOpen }}>
              <IconSymbol name={searchOpen ? 'xmark' : 'magnifyingglass'} size={18} color={c.text} />
            </HeaderButton>
            <HeaderButton
              onPress={() => { closeSearch(); goToday(); }}
              accessibilityLabel={tr.today}>
              <IconSymbol name="calendar" size={18} color={isCurrentPeriod ? c.accent : c.text} />
            </HeaderButton>
            <HeaderButton
              onPress={() => setShowGcalSheet(true)}
              accessibilityLabel="Google Calendar">
              {gcal.syncing || gcal.busy === 'sync'
                ? <ActivityIndicator size="small" color={dsTokens(isDark).status.success} />
                : <IconSymbol
                    name={gcalAttention ? 'exclamationmark.triangle.fill' : gcalConn ? 'checkmark.circle.fill' : 'arrow.triangle.2.circlepath'}
                    size={18}
                    color={gcalAttention ? dsTokens(isDark).status.warning : gcalConn ? dsTokens(isDark).status.success : c.text} />}
            </HeaderButton>
          </>
        }
      />
      {!searchOpen ? <CalendarToolbar
        view={view}
        onViewChange={setView}
        title={title}
        onPrev={goPrev}
        onNext={goNext}
        projects={projects}
        filter={filter}
        onFilterChange={setFilter}
        showDone={showDone}
        onToggleDone={() => setShowDone(v => !v)}
        onlyMine={onlyMine}
        onToggleOnlyMine={() => setOnlyMine(v => !v)}
        canFilterMine={projects.length > 0 && Boolean(myUserId)}
        wide={isWide}
        c={c}
        tr={tr}
      /> : null}
      {undatedHint}
      {content}
    </SafeAreaView>
  );

  // Тост «Скасувати» стоїть там само, де FAB, — поки він видно, FAB ховаємо.
  const fabButton = !searchOpen && !undoVisible ? (
    <TouchableOpacity
      onPress={() => openCreate({ day: anchor })}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={tr.calCreateTitle}
      testID="calendar-fab"
      style={[st.fab, isWide ? st.fabWide : null, { backgroundColor: c.action }, shadow[isDark ? 'dark' : 'light'].popover, navInset ? { bottom: (isWide ? 68 : 28) + navInset } : null]}>
      <IconSymbol name="plus" size={24} color={c.onAction} />
    </TouchableOpacity>
  ) : null;

  const detailHeader = selectedMtg && selectedOrig ? (
    <MeetingDetailHeader
      meeting={selectedMtg}
      original={selectedOrig}
      onEdit={() => editMeetingInstance(selectedMtg, openOverDetail)}
      onClose={() => setSelectedKey(null)}
      // B38: «Перенести / Копіювати в…» — оригінал, не екземпляр повтору.
      onMove={() => {
        const orig = selectedOrig;
        setSelectedKey(null);
        openRecordMove({ collection: 'meetings', localId: orig._origId ?? orig.id, title: orig.title, record: orig as unknown as Record<string, unknown> }, { delayMs: RECORD_MOVE_AFTER_CLOSE_MS });
      }}
      // Телефон — ручка в шапці аркуша DetailPane; планшет — ручку (якщо
      // це аркуш) дає BottomSheet, панель праворуч — без ручки.
      isExpanded={isWide}
      colors={c}
      tr={tr}
    />
  ) : null;
  const detailBody = selectedMtg && selectedOrig ? (
    <MeetingDetailBody
      meeting={selectedMtg}
      original={selectedOrig}
      project={meetingProject(selectedOrig, projects)}
      timer={selectedTimer}
      onToggleTimer={() => { void toggleMeetingTimer(selectedOrig); }}
      onEdit={() => editMeetingInstance(selectedMtg, openOverDetail)}
      onRecord={() => openOverDetail(() => setRecordingMtgId(selectedOrig.id))}
      onPlayRecording={uri => { void playRecording(uri); }}
      onDeleteRecording={uri => deleteRecording(selectedOrig.id, uri)}
      playingUri={playingUri}
      // Аркуш (телефон / вузький iPad) закриваємо перед відкриттям нотатки, панель — ні.
      onBeforeOpenNote={detailIsPanel ? undefined : () => setSelectedKey(null)}
      onReschedule={selectedMtg && canRescheduleMeeting(selectedMtg)
        ? () => { const inst = selectedMtg; openOverDetail(() => setRescheduleMtg(inst)); }
        : undefined}
      colors={c}
      tr={tr}
      locale={locale}
    />
  ) : null;

  // Статична зона планшета: міні-місяць (крім виду «Місяць») + список дня
  // лише для читання. Поки дані вантажаться — нічого (головна має спінер).
  const staticPane = isWide && initialized ? (
    <CalendarStaticPane
      showMiniMonth={view !== 'month'}
      monthTitle={periodTitle('month', anchor, tr)}
      monthRows={monthRows}
      month={anchorDate.getMonth()}
      todayKey={todayKey}
      selectedKey={anchor}
      tasksByDay={tasksByDay}
      meetingsByDay={meetingsByDay}
      sprintBars={sprintBars}
      onSelectDay={setAnchor}
      onPrevMonth={() => setAnchor(a => shiftAnchor('month', a, -1))}
      onNextMonth={() => setAnchor(a => shiftAnchor('month', a, 1))}
      agenda={renderAgenda(anchor, true)}
      c={c}
      tr={tr}
    />
  ) : null;

  const layout = isWide ? (
    <ZoneLayout
      testID="calendar-zones"
      main={mainColumn}
      static={staticPane}
      showStatic={zonePrefs.static}
      dynamic={detailBody}
      dynamicOpen={detailOpen}
      onCloseDynamic={() => setSelectedKey(null)}
      dynamicHeader={detailHeader}
      dynamicLabel={selectedMtg?.title ?? zs.eventDetails}
      dynamicScrollRef={detailScrollRef}
      // ✕ і «Редагувати» дає сама шапка події (MeetingDetailHeader).
      dynamicChrome={false}
      panels={{ static: zonePrefs.static, dynamic: zonePrefs.dynamic }}
      onTogglePanel={toggleZonePanel}
      fab={fabButton}
    />
  ) : (
    // Телефон (compact) — розкладка без змін: головна + FAB + аркуш деталі.
    <View style={{ flex: 1, flexDirection: 'column' }}>
      <View style={{ flex: 1 }}>
        {mainColumn}
        {fabButton}
      </View>

      <DetailPane
        open={!!selectedMtg}
        wide={false}
        onClose={() => setSelectedKey(null)}
        isDark={isDark}
        sheetColor={c.sheet}
        borderColor={c.border}
        maxHeight={height * 0.86}
        scrollRef={detailScrollRef}
        header={detailHeader}>
        {detailBody}
      </DetailPane>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg1 }}>
      <MeshBackground />
      {layout}

      <CreateChooser
        visible={!!createTarget}
        subtitle={createSubtitle}
        onClose={() => setCreateTarget(null)}
        onMeeting={chooseMeeting}
        onTask={chooseTask}
        isDark={isDark}
        wide={isWide}
        c={c}
        tr={tr}
      />

      <MeetingFormSheet
        visible={showForm}
        initial={formInitial}
        presetDate={formPresetDate}
        presetProjectId={presetProjectId}
        onClose={() => { setShowForm(false); setFormOccurrence(null); }}
        onSave={handleFormSave}
        onDelete={formInitial?.id ? () => {
          const target = formOccurrence?.instance ?? meetings.find(m => m.id === formInitial.id);
          if (!target) return;
          deleteMeetingInstance(target, {
            scope: formOccurrence ? 'one' : 'all',
            onDeleted: () => { setShowForm(false); setFormOccurrence(null); },
          });
        } : undefined}
        isDark={isDark}
        lang={lang}
        tr={tr}
        markedDays={markedDays}
        projects={projects as readonly CalendarProject[]}
        currentUserId={myUserId}
        isProjectOwner={formProjectRole === 'owner'}
        clients={clients}
      />

      <CalendarTaskCreate
        visible={!!taskCreateDay}
        deadline={taskCreateDay ? deadlineIsoForKey(taskCreateDay) : null}
        projectId={presetProjectId}
        projects={projects}
        sprints={sprints}
        statuses={statuses}
        userId={myUserId}
        onCreate={createTask}
        onClose={() => setTaskCreateDay(null)}
        isDark={isDark}
        locale={locale}
        c={c}
      />

      <GoogleCalendarSheet visible={showGcalSheet} onClose={() => { setShowGcalSheet(false); gcal.clearMessages(); }} gcal={gcal} isDark={isDark} c={c}
        trash={gcalTrash} onRestoreLocal={restoreLocalMeeting} />

      <RecordingModal
        visible={!!recordingMtgId}
        isRecording={isRecording}
        startedAt={recordingStartedAt}
        onStart={() => { if (recordingMtgId) void startRecording(recordingMtgId); }}
        onStop={() => { void stopRecording(); }}
        onClose={() => setRecordingMtgId(null)}
        isDark={isDark}
        c={c}
      />

      <RescheduleSheet
        meeting={rescheduleMtg}
        onClose={() => setRescheduleMtg(null)}
        onApply={applyRescheduleFromSheet}
        isDark={isDark}
        wide={isWide}
        lang={lang}
        c={c}
        tr={tr}
        markedDays={markedDays}
      />

      {projectTaskSheet}
      {undoElement}
    </View>
  );
}

const st = StyleSheet.create({
  fab: {
    position: 'absolute', right: 20, bottom: Platform.OS === 'ios' ? 48 : 28, width: 56, height: 56,
    borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center',
  },
  // Планшет: FAB над трьома крапками панелей (PanelToggles під головною).
  fabWide: { bottom: 68 },
  hint: {
    minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 8, marginBottom: 10,
  },
});
