import { isPersonalTask } from './task-contract';
import { isSameMonth } from './dateUtils';
import { exactDeadlineMs, isDeadlinePast } from './taskDeadline';

/** Легасі-пріоритет: досі пишеться КОЖНИМ збереженням (dual-write, CONTRACT §B). */
export type LegacyPriority = 'high' | 'medium' | 'low';
/** P0 (найвищий) … P5 (найнижчий). */
export type PriorityLevel = 0 | 1 | 2 | 3 | 4 | 5;
/** null = явно «без пріоритету». */
export type TaskPriority = PriorityLevel | null;
/** @deprecated аліас для наявних імпортів — використовуйте LegacyPriority. */
export type Priority = LegacyPriority;
export type Status = 'active' | 'done';
export type SortBy = 'status' | 'priority' | 'newest' | 'oldest' | 'name' | 'deadline';
export type Filter = 'all' | 'active' | 'done';

export interface SubTask {
  id: string;
  title: string;
  done: boolean;
  reminderAt?: string;
}

export interface TaskTimeEntry {
  id: string;
  startedAt: string;
  endedAt?: string;
  duration: number;
}

export type HistoryEventType =
  | 'created' | 'edited' | 'done' | 'active'
  | 'timer_start' | 'timer_stop'
  | 'subtask_add' | 'subtask_done' | 'subtask_undone';

export interface TaskHistoryEvent {
  id: string;
  at: string;
  type: HistoryEventType;
  note?: string;
  /**
   * Лише в подіях `done`: звідки задача прийшла (utils/taskCompletion.ts) —
   * зняття «готово» повертає її туди ж і відкриває ті самі підзавдання.
   */
  reopen?: { columnId?: string; openSubtaskIds?: string[] };
}

export interface Task {
  integrationArchived?: boolean;
  /** `removed_at_source` — задачу видалили у Worksection (бейдж «Видалено у WS»). */
  integrationArchiveReason?: string;
  /** Пише сервер. `errorCode`/`pending` — стан черги WS-дзеркала (worksection-2way §J1). */
  integration?: { provider: string; linkId: string; state: string; url?: string; errorCode?: string; pending?: boolean };
  /** Задачу відвʼязали від WS (G1): звичайна задача з посиланням на колишнє джерело. */
  integrationUnlinked?: { provider: string; at?: string; url?: string };
  /** WS-дзеркало (B1), пише сервер: сирий WS-пріоритет 0..10. */
  externalPriority?: number | null;
  /** WS-дзеркало: імʼя незіставленого WS-виконавця. */
  externalAssigneeLabel?: string;
  /** WS-дзеркало: чекліст задачі у WS, лише для читання. */
  externalChecklist?: { id: string; title: string; done: boolean }[];
  /** WS-дзеркало: задача лише у Flowi — ставиться при створенні, далі незмінне. */
  localOnly?: boolean;
  /** WS-дзеркало: local id WS-повʼязаного батька — ставиться при створенні. */
  parentTaskId?: string;
  backlogKind?: 'idea' | 'bug';
  bugSteps?: string;
  bugExpected?: string;
  bugActual?: string;
  bugSeverity?: 'low' | 'normal' | 'high' | 'critical';
  completedAt?: string;
  reviewRequired?: boolean;
  reviewerId?: string | null;
  reviewState?: "none" | "pending" | "approved" | "changes_requested" | "needs_reviewer";
  reviewFeedback?: string;
  resultRequirements?: ("summary" | "link" | "file")[];
  resultSummary?: string;
  resultLinks?: string[];
  resultFiles?: string[];
  blocked?: boolean;
  blockReason?: string;
  blockedById?: string | null;
  dependencyIds?: string[];

  id: string;
  /** Час останньої правки на клієнті. Проставляє saveSynced — основа LWW. */
  updatedAt?: string;
  title: string;
  /** Опційний: веб-клієнт пише undefined замість порожнього рядка, тож
   *  вважати поле обовʼязковим означало б падати на його даних. */
  description?: string;
  /** Легасі-поле. Може бути відсутнім (задачі з деталі проєкту старих збірок). */
  priority?: LegacyPriority;
  /** P0…P5 або null («без пріоритету»). Відсутнє = запис ще не зберігав новий клієнт. */
  priorityLevel?: TaskPriority;
  status: Status;
  kanbanColumnId?: string;
  subtasks: SubTask[];
  createdAt: string;
  startDate?: string;
  estimatedMinutes?: number;
  deadline?: string;
  /**
   * Дедлайн має час, обраний людиною (utils/taskDeadline.ts). Пишеться ЛИШЕ
   * `true`; відсутній (або будь-що інше) = дедлайн лише на день — сервер тоді
   * нагадує про прострочку о 9:00 наступного дня. Чинний ЛИШЕ разом із
   * `deadlineTimeAt === deadline` (isTimedDeadline, контракт C1).
   */
  deadlineHasTime?: boolean;
  /** Копія `deadline`, записана разом із `deadlineHasTime: true` (C1). */
  deadlineTimeAt?: string;
  projectId?: string;
  /**
   * Спринт проєкту (utils/sprintUtils.ts). Порожній/відсутній = беклог
   * проєкту — це НЕ помилка й не привід для міграції: усі наявні завдання
   * саме такі. У «Сьогодні» спринт не впливає ні на що: там тягне виключно
   * власний deadline завдання.
   */
  sprintId?: string;
  reminderAt?: string;
  timeEntries?: TaskTimeEntry[];
  history?: TaskHistoryEvent[];
  /**
   * Хто створив завдання в межах проєкту (WORKSPACE_PROJECTS_CONTRACT §3.3,
   * §3.7 — «моє» = особистий потік АБО assigneeId==me АБО (assigneeId
   * порожній і createdBy==me)). `user.id` — рядок, як і скрізь у синку.
   * Відсутнє для особистих завдань і легасі-записів до цього поля.
   */
  createdBy?: string;
  /** Виконавець (§4.5, командна фаза) — адитивне поле, тут лише для форми. */
  assigneeId?: string | null;
}

// ─── Пріоритет P0–P5 (CONTRACT §B) ────────────────────────────────────────────
//
// Правила однакові з вебом (lib/priority.ts) — дані синхронізуються між
// клієнтами, тож будь-яка розбіжність тут означала б різний порядок і різні
// бейджі для того самого завдання на телефоні й у браузері.

export const PRIORITY_LEVELS: readonly PriorityLevel[] = [0, 1, 2, 3, 4, 5];
/** Нові завдання — P3 (→ 'medium', тобто старий типовий для старих клієнтів). */
export const DEFAULT_PRIORITY_LEVEL: PriorityLevel = 3;
export const PRIORITY_LEVEL_COLORS: Record<PriorityLevel, string> = {
  0: '#EF4444',
  1: '#F97316',
  2: '#F59E0B',
  3: '#3B82F6',
  4: '#64748B',
  5: '#94A3B8',
};
export const LEGACY_TO_LEVEL: Record<LegacyPriority, PriorityLevel> = { high: 1, medium: 3, low: 4 };
/** ≈15% альфа-суфікс для #RRGGBB. */
export const PRIORITY_BADGE_BG_ALPHA_HEX = '26';

export function isPriorityLevel(v: unknown): v is PriorityLevel {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 5;
}

export function isLegacyPriority(v: unknown): v is LegacyPriority {
  return v === 'high' || v === 'medium' || v === 'low';
}

/** P0,P1 → high; P2,P3 → medium; P4,P5,null → low. */
export function toLegacyPriority(level: TaskPriority): LegacyPriority {
  if (level === 0 || level === 1) return 'high';
  if (level === 2 || level === 3) return 'medium';
  return 'low';
}

/**
 * Єдиний пріоритет запису з двох полів.
 *
 * Старі клієнти переписують `priority`, але зберігають (tasks) або гублять
 * (спільні елементи — сервер замінює data) `priorityLevel`. Тому розбіжність
 * між полями означає «старий клієнт змінив пріоритет після нас» — і перемагає
 * легасі-значення.
 */
export function normalizePriority(item: { priority?: unknown; priorityLevel?: unknown }): TaskPriority {
  const lvl = isPriorityLevel(item?.priorityLevel) ? item.priorityLevel : undefined;
  const isNull = item?.priorityLevel === null;
  const legacy = isLegacyPriority(item?.priority) ? item.priority : undefined;
  if (lvl !== undefined) {
    if (legacy !== undefined && toLegacyPriority(lvl) !== legacy) return LEGACY_TO_LEVEL[legacy];
    return lvl;
  }
  if (isNull) {
    if (legacy !== undefined && legacy !== toLegacyPriority(null)) return LEGACY_TO_LEVEL[legacy];
    return null;
  }
  if (legacy !== undefined) return LEGACY_TO_LEVEL[legacy];
  return null;
}

/** Dual-write патч для колекції `tasks`. ЗАВЖДИ розгортається в збережене завдання. */
export function priorityFields(level: TaskPriority): { priorityLevel: TaskPriority; priority: LegacyPriority } {
  return { priorityLevel: level, priority: toLegacyPriority(level) };
}

/**
 * Для спільних елементів групи: null → `{ priorityLevel: null }` БЕЗ ключа
 * `priority` (старий UI спільних списків не показує бейдж, коли priority нема).
 */
export function sharedPriorityFields(level: TaskPriority): { priorityLevel: TaskPriority; priority?: LegacyPriority } {
  if (level === null) return { priorityLevel: null };
  return { priorityLevel: level, priority: toLegacyPriority(level) };
}

export function priorityColor(level: TaskPriority): string | null {
  return isPriorityLevel(level) ? PRIORITY_LEVEL_COLORS[level] : null;
}

export function priorityBadgeBg(level: TaskPriority): string | null {
  const color = priorityColor(level);
  return color ? color + PRIORITY_BADGE_BG_ALPHA_HEX : null;
}

/** 'P0'..'P5', '' для «без пріоритету» (мовно-нейтральне). */
export function priorityLabel(level: TaskPriority): string {
  return isPriorityLevel(level) ? `P${level}` : '';
}

/** P0 першим … P5, без пріоритету — В КІНЦІ; рівні — 0. */
export function comparePriorityLevel(a: TaskPriority, b: TaskPriority): number {
  const ra = isPriorityLevel(a) ? a : 6;
  const rb = isPriorityLevel(b) ? b : 6;
  return ra - rb;
}

export function comparePriority(
  a: { priority?: unknown; priorityLevel?: unknown },
  b: { priority?: unknown; priorityLevel?: unknown },
): number {
  return comparePriorityLevel(normalizePriority(a), normalizePriority(b));
}

/** Порожній вибір = без фільтра; завдання без пріоритету не проходять непорожній вибір. */
export function matchesPriorityFilter(
  item: { priority?: unknown; priorityLevel?: unknown },
  selected: readonly PriorityLevel[],
): boolean {
  if (!selected.length) return true;
  const level = normalizePriority(item);
  return level !== null && selected.includes(level);
}

/** @deprecated легасі-ранг; нове сортування — comparePriority. */
export const PRIORITY_ORDER: Record<LegacyPriority, number> = { high: 0, medium: 1, low: 2 };

/** @deprecated легасі-кольори; нові бейджі — PRIORITY_LEVEL_COLORS / priorityColor. */
export const PRIORITY_COLORS: Record<LegacyPriority, string> = {
  high:   '#EF4444',
  medium: '#F59E0B',
  low:    '#10B981',
};

/**
 * Завершення завдання закриває всі його підзавдання. Правило одне на всі
 * шляхи в «Готово» (чекбокс, колонка дошки, статус у формі), бо інакше
 * завдання «готово» висить з 2/5 і прогресом, що бреше.
 * Лише на ПЕРЕХОДІ в done: правка вже завершеного завдання не відмічає
 * назад підзадачу, яку людина свідомо зняла. Повернення в роботу підзадачі
 * теж не скидає.
 */
export function closeSubtasksOnDone<T extends Pick<Task, 'status' | 'subtasks'>>(prev: Pick<Task, 'status'>, next: T): T {
  if (prev.status === 'done' || next.status !== 'done') return next;
  if (!next.subtasks?.length || next.subtasks.every(s => s.done)) return next;
  return { ...next, subtasks: next.subtasks.map(s => (s.done ? s : { ...s, done: true })) };
}

export function getProgress(t: Task): number {
  if (t.status === 'done') return 100;
  if (!t.subtasks.length) return 0;
  return Math.round((t.subtasks.filter(s => s.done).length / t.subtasks.length) * 100);
}

/**
 * «Моє» завдання для ОСОБИСТОГО простору («Сьогодні», «Завдання»):
 * особистий потік (немає `projectId`) АБО задача проєкту, ПРИЗНАЧЕНА мені
 * (`assigneeId == me`).
 *
 * Правило користувача (2026-09-22): «завдання з проєкту позначаємо в
 * особистому тільки тоді, коли воно призначене на мене». Раніше сюди ще
 * потрапляли непризначені задачі, створені мною, і безавторські задачі
 * проєктів, де я власник, — і особистий простір засмічувався беклогом
 * проєкту. Дзеркалить веб `isTaskAssignedToMe` (lib/task-filters.ts).
 *
 * Виняток один: проєкт, якого ще немає серед моїх ролей (`roles` передано, але
 * проєкту в ньому нема — міграція §3.6 не відпрацювала), — запис фізично
 * лежить в особистому потоці. Беремо непризначений або призначений мені;
 * чужий assignee виключений, як і на вебі (joinedProjectIds).
 */
export function isMyTask(
  task: Pick<Task, 'projectId' | 'assigneeId' | 'createdBy' | 'backlogKind'>,
  myUserId: string | null | undefined,
  /** Ролі й legacy-маршрутизація — contracts/task-contract.md. */
  roles?: Readonly<Record<string, string>>,
): boolean {
  return isPersonalTask(task, myUserId, roles);
}

/**
 * Виконавець задачі, яку щойно перенесли в проєкт (чи створили в проєкті)
 * з ОСОБИСТОГО простору: не обраний — я. Інакше за правилом isMyTask
 * («в особистому лише призначене мені») задача зникала б одразу після
 * збереження.
 */
export function assigneeForPersonalProjectTask(
  task: Pick<Task, 'projectId' | 'assigneeId'>,
  myUserId: string | null | undefined,
): string | undefined {
  if (!task.projectId) return undefined;
  return task.assigneeId || (myUserId ?? undefined);
}

/**
 * `createdBy` після зміни проєкту в редакторі (§3.7): особиста задача не має
 * `createdBy`, а в проєкті автор потрібен (коментарі, активність). На
 * видимість в особистому просторі він більше не впливає — див. isMyTask і
 * assigneeForPersonalProjectTask. Наявний `createdBy` НЕ чіпаємо: авторство не
 * змінюється переносом чи повторним збереженням форми.
 */
export function createdByAfterProjectChange(
  task: Pick<Task, 'projectId' | 'createdBy'>,
  myUserId: string | null | undefined,
): string | undefined {
  if (!task.projectId || task.createdBy) return task.createdBy;
  return myUserId ?? undefined;
}

/** Мінімальна форма учасника проєкту, якої досить для підпису виконавця
 *  (уникає прямого імпорту `MemberOut` зі `store/project-team` в утиліту —
 *  структурна типізація TS сама перевірить сумісність на виклику). */
export interface AssigneeLookupMember {
  user: { id: string | number; name: string; email: string };
}

/**
 * Підпис виконавця для картки завдання (§4.5): «Я», коли `assigneeId`
 * збігається з поточним користувачем (той самий фолбек, що вже показує
 * пікер у `TaskEditForm`), інакше ім'я/пошта учасника з кешу
 * `project_members_v1`. `null` — коли виконавця нема або кеш ще не знає
 * такого учасника (проєкт без командного кешу, учасника прибрали) —
 * картка тоді просто не показує бейдж, а не «невідомий».
 */
export function assigneeDisplayName(
  assigneeId: string | null | undefined,
  members: readonly AssigneeLookupMember[],
  myUserId: string | null | undefined,
  meLabel: string,
): string | null {
  if (!assigneeId) return null;
  if (myUserId && assigneeId === myUserId) return meLabel;
  const member = members.find(m => String(m.user.id) === assigneeId);
  if (!member) return null;
  return member.user.name || member.user.email || null;
}

/**
 * Приймає структурний зріз, а не весь `Task`: екрани оголошують власні
 * інтерфейси завдання (з recurrence, recordings тощо), і номінально
 * несумісний тип змушував би або кастити, або тримати локальну копію правила.
 */
export function isOverdue(
  task: Pick<Task, 'deadline' | 'status'> & { deadlineHasTime?: boolean | null; deadlineTimeAt?: string | null },
  now: Date = new Date(),
): boolean {
  if (!task.deadline || task.status === 'done') return false;
  // Контракт C2 (той самий isDeadlinePast, що у вебі й у знімку годинника):
  // точний дедлайн (isTimedDeadline) — з моменту; добовий — з наступної
  // ЛОКАЛЬНОЇ доби; голий `YYYY-MM-DD` — саме ця доба, без UTC-зсуву.
  return isDeadlinePast(task, now);
}

/**
 * Кінець локальної доби дедлайну. Голий `YYYY-MM-DD` — саме цей день (як у
 * вебі isDeadlinePast і в знімку годинника), а не UTC-північ: `new Date('2026-10-18')`
 * на захід від UTC — це ще 17-те, і задача «прострочувалась» на день раніше.
 */
function endOfDeadlineDay(deadline: string): Date {
  const bare = /^(\d{4})-(\d{2})-(\d{2})$/.exec(deadline.trim());
  const d = bare ? new Date(Number(bare[1]), Number(bare[2]) - 1, Number(bare[3])) : new Date(deadline);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function deadlineDiff(
  iso: string,
  hasTime?: boolean | null,
  timeAt?: string | null,
): number {
  const exact = exactDeadlineMs({ deadline: iso, deadlineHasTime: hasTime, deadlineTimeAt: timeAt });
  if (exact !== null) {
    const ms = exact - Date.now();
    // Момент минув — уже «прострочено», навіть якщо до кінця доби ще є час.
    return ms < 0 ? Math.min(-1, Math.floor(ms / 86400000)) : Math.ceil(ms / 86400000);
  }
  return Math.ceil((endOfDeadlineDay(iso).getTime() - Date.now()) / 86400000);
}

export function deadlineColor(task: Task, fallback: string): string {
  if (!task.deadline || task.status === 'done') return fallback;
  const diff = deadlineDiff(task.deadline, task.deadlineHasTime, task.deadlineTimeAt);
  if (diff < 0) return '#EF4444';
  if (diff <= 1) return '#F59E0B';
  return fallback;
}

export function filterTasksByMonth<T extends Pick<Task, 'createdAt' | 'deadline' | 'status' | 'history' | 'updatedAt'>>(
  tasks: readonly T[],
  month: Date,
): T[] {
  return tasks.filter(t => {
    const created = isSameMonth(new Date(t.createdAt), month);
    const deadline = t.deadline ? isSameMonth(new Date(t.deadline), month) : false;
    // Незавершене в будь-якому статусі (веб писав і 'todo'/'in_progress').
    const isActive = t.status !== 'done';
    // Свіже завершене місяць не ховає: інакше на початку місяця задача,
    // закрита вчора, зникала з «Усі» на мобільному, але лишалась у вебі,
    // де місячного фільтра немає взагалі.
    if (!isActive && completedWithinDays(t, DONE_VISIBLE_DAYS)) return true;
    // Show active tasks from any month so nothing gets lost
    return created || deadline || isActive;
  });
}

export function sortTasks(tasks: Task[], by: SortBy): Task[] {
  return [...tasks].sort((a, b) => {
    switch (by) {
      // Усередині статусної групи порядок задає пріоритет: сам статус уже
      // винесений у заголовок групи й сортувати за ним удруге нема сенсу.
      case 'status':
      case 'priority':
        return comparePriority(a, b);
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'name':
        return a.title.localeCompare(b.title);
      case 'deadline': {
        const aD = a.deadline ? new Date(a.deadline).getTime() : Infinity;
        const bD = b.deadline ? new Date(b.deadline).getTime() : Infinity;
        return aD - bD;
      }
      default:
        return 0;
    }
  });
}

/**
 * Чи підходить завдання під пошуковий запит (назва або опис).
 *
 * `description` свідомо читається через ?? '': веб-клієнт пише туди undefined
 * замість порожнього рядка, і пряме звертання до .toLowerCase() валило пошук
 * на кожному завданні, створеному у вебі без опису.
 */
export function taskMatchesSearch(
  task: Pick<Task, 'title' | 'description'>,
  query: string,
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (task.title ?? '').toLowerCase().includes(q)
    || (task.description ?? '').toLowerCase().includes(q);
}

export function applyTaskFilters(
  tasks: Task[],
  {
    filter,
    search,
    projectId,
    priority,
    priorities,
    dateFilter,
  }: {
    filter: Filter;
    search: string;
    projectId?: string;
    /** @deprecated одиночний легасі-фільтр: збігається з рівнями, що мапляться в це легасі-значення. */
    priority?: LegacyPriority;
    /** Мультивибір P0…P5; порожній = без фільтра. */
    priorities?: readonly PriorityLevel[];
    dateFilter?: string | null;
  },
): Task[] {
  return tasks.filter(t => {
    if (filter !== 'all' && t.status !== filter) return false;
    if (!taskMatchesSearch(t, search)) return false;
    if (projectId && t.projectId !== projectId) return false;
    if (priority && isLegacyPriority(priority)) {
      // Легасі-фільтр означає всю легасі-групу: 'high' = P0 і P1 (а не лише P1).
      const level = normalizePriority(t);
      if (level === null || toLegacyPriority(level) !== priority) return false;
    }
    if (priorities && !matchesPriorityFilter(t, priorities)) return false;
    if (dateFilter) {
      const tDate = new Date(t.createdAt).toDateString();
      if (tDate !== dateFilter) return false;
    }
    return true;
  });
}

/**
 * Коли завдання завершили — СТРОГО, лише за подією 'done' в історії.
 *
 * Для погляду «сьогодні»: відкат `completedAt()` до `updatedAt` там бреше —
 * будь-який перезапис задачі (синк, міграція, правка назви) зсуває updatedAt
 * на сьогодні, і давно закрита справа вилазила в «Готово» дня. Подію 'done'
 * тепер гарантує шар запису (withCompletionEvent у store/synced-storage.ts).
 */
export function completedEventAt(task: Pick<Task, 'history'>): Date | null {
  const history = task.history ?? [];
  for (let i = history.length - 1; i >= 0; i--) {
    const event = history[i];
    if (event?.type === 'done' && event.at) return new Date(event.at);
  }
  return null;
}

/**
 * Дописує подію 'done', коли задача щойно стала виконаною, а шлях, що її
 * закрив (галочка на «Сьогодні», дошка проєкту, колонка з isDone…), подію не
 * записав. Одна точка в шарі запису замість правки кожного з цих шляхів.
 */
export function withCompletionEvent<T extends Pick<Task, 'status' | 'history'>>(
  prev: Pick<Task, 'status' | 'history'> | undefined,
  next: T,
  at: string,
): T {
  if (next.status !== 'done' || prev?.status === 'done') return next;
  const history = next.history ?? [];
  const fresh = history.slice(prev?.history?.length ?? 0);
  if (fresh.some(event => event?.type === 'done')) return next;
  const event = { id: `${Date.parse(at)}${Math.random().toString(36).slice(2)}`, at, type: 'done' as const };
  return { ...next, history: [...history, event] };
}

/**
 * Коли завдання завершили.
 *
 * Окремого поля під це немає, тож ідемо ланцюжком від найточнішого до
 * найгрубішого: остання подія 'done' в історії → updatedAt → нічого. Остання
 * ланка важлива: у завдання, закритого до появи історії, дати завершення
 * просто не існує, і вигадувати її (наприклад, беручи createdAt) означало б
 * витягувати на екран дня випадкові старі завдання.
 */
export function completedAt(task: Pick<Task, 'history' | 'updatedAt'>): Date | null {
  const events = (task.history ?? []).filter(event => event.type === 'done');
  const last = events[events.length - 1];
  if (last?.at) return new Date(last.at);
  if (task.updatedAt) return new Date(task.updatedAt);
  return null;
}

/** Скільки днів завершене завдання лишається в списку завдань. Старіше — в Архіві. */
export const DONE_VISIBLE_DAYS = 2;

/**
 * Чи завершене завдання ще «свіже».
 *
 * Список завдань — про роботу, а не про історію: сотня закритих справ під
 * активними ховає те, заради чого екран відкривають. Вікно рахується в
 * КАЛЕНДАРНИХ добах, а не в годинах: закрите вчора ввечері мусить бути видно
 * зранку, а не зникати через двадцять годин.
 *
 * Завдання без жодної дати завершення (закрите до появи історії) вважається
 * старим: вигадувати йому «сьогодні» означало б назавжди прибити його до
 * верху списку.
 */
export function completedWithinDays(
  task: Pick<Task, 'history' | 'updatedAt'>,
  days: number = DONE_VISIBLE_DAYS,
  now: Date = new Date(),
): boolean {
  const at = completedAt(task);
  if (!at) return false;
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const from = new Date(startOfToday);
  from.setDate(from.getDate() - (days - 1));
  return at.getTime() >= from.getTime();
}
