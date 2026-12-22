/**
 * utils/taskGroups.ts — групи задач на екрані «Завдання» (дзеркало веб lib/task-groups.ts).
 *
 * Група — іменований набір задач, з яким працюють разом: запустити таймер
 * усім, зупинити всі, відмітити виконаними всі або кожну окремо.
 *
 * Належність тримає ГРУПА (`taskIds`), а не задача — свідомо НЕ як спринт
 * (`task.sprintId`): «Задачі» агрегує задачі з усіх проєктів, а учасник
 * проєкту може писати в задачу лише поля виконання (сервер:
 * core/teamwork_policy.py EXECUTION_FIELDS), тож `task.groupId` сервер би
 * відхилив; до того ж особиста група їхала б усій команді. Група живе лише в
 * особистому потоці (`task_groups`, core/sync_contract.py).
 *
 * `taskIds` міняємо ЛИШЕ через `update()` функціями нижче — запис будується
 * з найсвіжішої версії групи, і дві правки з різних вкладок не губляться.
 * Висячі id (задачу видалили або вона зникла з доступу) НЕ чистимо записом,
 * а просто не показуємо: задача могла лише тимчасово випасти з синку.
 */

import type { ActiveTimer } from "./activeTimers";
import type { Task } from "./taskUtils";
import { uuidV4 } from "./uuid";

export const TASK_GROUPS_COLLECTION = "task_groups";

/** Палітра груп — та сама, що в проєктів, щоб кольори в застосунку були однією мовою. */
export const TASK_GROUP_COLORS: readonly string[] = [
  "#7C3AED", "#0EA5E9", "#10B981", "#F59E0B",
  "#EF4444", "#8B5CF6", "#EC4899", "#6366F1",
];

export interface TaskGroup {
  id: string;
  name: string;
  color?: string;
  /** Порядок задач у групі — порядок показу. */
  taskIds: string[];
  /** Позиція групи в смузі; менше — лівіше. */
  order?: number;
  /**
   * Налаштування: «Запустити всі» спершу зупиняє інші таймери задач, що не
   * належать групі, — щоб час не рахувався паралельно на сторонню роботу.
   */
  stopOthersOnStart?: boolean;
  /** Ховати виконані задачі в розгорнутій групі. */
  hideDone?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const TASK_GROUP_NAME_MAX = 60;

export function newTaskGroupId(): string {
  return `tg-${uuidV4()}`;
}

function uniqueIds(ids: readonly unknown[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of ids) {
    if (typeof id !== "string" || !id || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

/** Запис із синку → придатна група, або null (битий запис не показуємо). */
export function normalizeTaskGroup(raw: unknown): TaskGroup | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  if (typeof record.id !== "string" || !record.id) return null;
  const name = typeof record.name === "string" ? record.name.trim() : "";
  return {
    ...(record as unknown as TaskGroup),
    name: name || "Без назви",
    taskIds: uniqueIds(Array.isArray(record.taskIds) ? record.taskIds : []),
  };
}

/** Порядок смуги: `order`, далі дата створення, далі id — стабільно. */
export function sortTaskGroups(groups: readonly TaskGroup[]): TaskGroup[] {
  return [...groups].sort((left, right) => {
    const byOrder = (left.order ?? Number.MAX_SAFE_INTEGER) - (right.order ?? Number.MAX_SAFE_INTEGER);
    if (byOrder !== 0) return byOrder;
    const byCreated = (left.createdAt ?? "").localeCompare(right.createdAt ?? "");
    if (byCreated !== 0) return byCreated;
    return left.id.localeCompare(right.id);
  });
}

export function normalizeTaskGroups(raw: readonly unknown[]): TaskGroup[] {
  return sortTaskGroups(raw.map(normalizeTaskGroup).filter((group): group is TaskGroup => group !== null));
}

/** Нова група в кінці смуги. */
export function buildTaskGroup(
  input: { name: string; color?: string; taskIds?: readonly string[]; stopOthersOnStart?: boolean; hideDone?: boolean },
  existing: readonly TaskGroup[],
  now: Date = new Date(),
  id: string = newTaskGroupId(),
): TaskGroup {
  const maxOrder = existing.reduce((max, group) => Math.max(max, group.order ?? 0), 0);
  const stamp = now.toISOString();
  return {
    id,
    name: input.name.trim().slice(0, TASK_GROUP_NAME_MAX) || "Без назви",
    color: input.color,
    taskIds: uniqueIds(input.taskIds ?? []),
    order: existing.length ? maxOrder + 1 : 0,
    stopOthersOnStart: input.stopOthersOnStart || undefined,
    hideDone: input.hideDone || undefined,
    createdAt: stamp,
    updatedAt: stamp,
  };
}

/** Додати задачі в кінець (вже наявні — не дублюються). null — змін немає. */
export function withTasksAdded(group: TaskGroup, ids: readonly string[], now: Date = new Date()): TaskGroup | null {
  const next = uniqueIds([...group.taskIds, ...ids]);
  if (next.length === group.taskIds.length) return null;
  return { ...group, taskIds: next, updatedAt: now.toISOString() };
}

/** Прибрати задачі з групи (самі задачі не чіпаються). null — змін немає. */
export function withTasksRemoved(group: TaskGroup, ids: readonly string[], now: Date = new Date()): TaskGroup | null {
  const drop = new Set(ids);
  const next = group.taskIds.filter((id) => !drop.has(id));
  if (next.length === group.taskIds.length) return null;
  return { ...group, taskIds: next, updatedAt: now.toISOString() };
}

/** Задачі групи в її порядку; висячі id пропускаються. */
export function tasksOfGroup(group: TaskGroup, tasksById: ReadonlyMap<string, Task>): Task[] {
  const out: Task[] = [];
  for (const id of group.taskIds) {
    const task = tasksById.get(id);
    if (task) out.push(task);
  }
  return out;
}

export interface TaskGroupStats {
  total: number;
  done: number;
  running: number;
  /** Незавершені без таймера — кому «Запустити всі» справді щось запустить. */
  startable: number;
}

export function taskGroupStats(tasks: readonly Task[], runningTaskIds: ReadonlySet<string>): TaskGroupStats {
  let done = 0;
  let running = 0;
  let startable = 0;
  for (const task of tasks) {
    if (task.status === "done") done += 1;
    if (runningTaskIds.has(task.id)) running += 1;
    else if (task.status !== "done") startable += 1;
  }
  return { total: tasks.length, done, running, startable };
}

/**
 * Одна кнопка таймера в рядку групи (▶/■). ▶ — поки є що запустити, навіть
 * якщо частина задач уже йде (planGroupStart пропускає запущені); ■ — лише
 * коли запускати нічого, а щось іде. «Зупинити всі» при змішаному стані —
 * у меню ⋯ (див. groupNeedsStopInMenu).
 */
export function groupTimerAction(stats: Pick<TaskGroupStats, "running" | "startable">): "start" | "stop" {
  return stats.startable === 0 && stats.running > 0 ? "stop" : "start";
}

/** Кнопка рядка показує ▶, хоча таймери вже йдуть — «Зупинити всі» дає меню ⋯. */
export function groupNeedsStopInMenu(stats: Pick<TaskGroupStats, "running" | "startable">): boolean {
  return stats.running > 0 && groupTimerAction(stats) === "start";
}

/** id задач, у яких зараз іде таймер. */
export function runningTaskIdSet(timers: readonly ActiveTimer[]): Set<string> {
  const ids = new Set<string>();
  for (const timer of timers) if (timer.taskId) ids.add(timer.taskId);
  return ids;
}

/**
 * План «Запустити всі»: кому стартувати (незавершені без таймера й ті, які
 * можна редагувати), скільки пропущено, і — якщо так налаштовано — які
 * сторонні таймери задач спершу зупинити.
 */
export function planGroupStart(
  group: Pick<TaskGroup, "stopOthersOnStart"> & { taskIds?: readonly string[] },
  tasks: readonly Task[],
  timers: readonly ActiveTimer[],
  canEdit: (task: Task) => boolean,
): { start: Task[]; skipped: number; stopTaskIds: string[] } {
  const running = runningTaskIdSet(timers);
  const start: Task[] = [];
  let skipped = 0;
  for (const task of tasks) {
    if (task.status === "done" || running.has(task.id)) continue;
    if (!canEdit(task)) {
      skipped += 1;
      continue;
    }
    start.push(task);
  }
  // «Свої» — уся група, а не лише задачі періоду, які стартуємо: таймер
  // учасника групи поза періодом не є «стороннім» і не зупиняється.
  const members = new Set([...(group.taskIds ?? []), ...tasks.map((task) => task.id)]);
  const stopTaskIds = group.stopOthersOnStart
    ? [...running].filter((taskId) => !members.has(taskId))
    : [];
  return { start, skipped, stopTaskIds };
}

/**
 * Перенести задачі в групу: додати в `targetId` і прибрати з усіх інших —
 * задача живе щонайбільше в одній групі (інакше показалась би двічі).
 * Незмінені групи повертаються тими самими обʼєктами.
 */
export function withTasksMovedTo(
  groups: readonly TaskGroup[],
  targetId: string,
  ids: readonly string[],
  now: Date = new Date(),
): TaskGroup[] {
  return groups.map((group) =>
    group.id === targetId
      ? withTasksAdded(group, ids, now) ?? group
      : withTasksRemoved(group, ids, now) ?? group,
  );
}

/** Група очима обраного періоду. */
export interface PeriodTaskGroupView {
  group: TaskGroup;
  /** Задачі групи, що потрапляють у період (той самий набір, що список дня). */
  period: Task[];
  /** Решта задач групи — під приміткою «ще N поза періодом». */
  outside: Task[];
  /** Задачі періоду до показу (з урахуванням `hideDone`) — і для «Копіювати». */
  shown: Task[];
  /** Задачі поза періодом до показу (з урахуванням `hideDone`). */
  shownOutside: Task[];
}

/**
 * Розкласти групу на «в періоді» / «поза періодом». Предикат періоду тут НЕ
 * рахується: `periodIds` — id задач, які зараз показав би список дня
 * (applyTaskScope поверх filterTasksForList), тож правило одне на обидва.
 */
export function periodGroupView(
  group: TaskGroup,
  tasksById: ReadonlyMap<string, Task>,
  periodIds: ReadonlySet<string>,
): PeriodTaskGroupView {
  const period: Task[] = [];
  const outside: Task[] = [];
  for (const task of tasksOfGroup(group, tasksById)) {
    (periodIds.has(task.id) ? period : outside).push(task);
  }
  const keep = (task: Task) => !group.hideDone || task.status !== "done";
  return { group, period, outside, shown: period.filter(keep), shownOutside: outside.filter(keep) };
}

/** Смуга груп для періоду: лише групи, у яких є хоч одна задача періоду. */
export function taskGroupsForPeriod(
  groups: readonly TaskGroup[],
  tasksById: ReadonlyMap<string, Task>,
  periodIds: ReadonlySet<string>,
): PeriodTaskGroupView[] {
  return groups
    .map((group) => periodGroupView(group, tasksById, periodIds))
    .filter((view) => view.period.length > 0);
}

/**
 * «Копіювати» групу: заголовок `## назва`, далі кожна задача тим самим
 * форматом, що й одиночне копіювання (taskToMarkdown), через порожній рядок.
 */
export function taskGroupMarkdown<T>(
  name: string,
  tasks: readonly T[],
  formatTask: (task: T) => string,
): string {
  const heading = `## ${name.trim() || "Без назви"}`;
  return [heading, ...tasks.map(formatTask).filter((block) => block.trim().length > 0)].join("\n\n");
}
