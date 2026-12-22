import { localDateKey } from './dateUtils';
import { isExecutableTask } from './task-contract';
import { deadlineDayKey, isDeadlinePast } from './taskDeadline';
export type TeamRole = 'owner' | 'manager' | 'member' | 'viewer';
export interface TeamTask {
  backlogKind?: string; archivedAt?: string | null; deleted?: boolean;
  id: string; title: string; projectId?: string; status: string;
  assigneeId?: string | null; createdBy?: string; deadline?: string; deadlineHasTime?: boolean; deadlineTimeAt?: string; priorityLevel?: number | null;
  estimatedMinutes?: number; reviewRequired?: boolean; reviewerId?: string | null;
  reviewState?: 'none' | 'pending' | 'approved' | 'changes_requested' | 'needs_reviewer'; reviewFeedback?: string;
  resultRequirements?: ('summary' | 'link' | 'file')[]; resultSummary?: string;
  resultLinks?: string[]; resultFiles?: string[]; blocked?: boolean; blockReason?: string;
  blockedById?: string | null; dependencyIds?: string[];
  integration?: { provider: string; state?: string } | null;
  integrationArchiveReason?: string;
}
export interface Discussion { kind?: "topic" | "chat"; taskIds?: string[]; archivedAt?: string; id: string; projectId: string; title: string; body: string; authorId: string; createdAt: string; updatedAt?: string }
export interface Milestone { id: string; projectId: string; title: string; deadline?: string; taskIds: string[]; updatedAt?: string }
export interface TeamPreferences { id: string; projectId: string; userId: string; weeklyHours?: number | null; homePage?: 'my-work' | 'overview'; watchedTaskIds?: string[]; watchedDiscussionIds?: string[]; updatedAt?: string }
export interface WorkloadRow { userId: string; name: string; plannedMinutes: number; otherProjectMinutes: number; unestimated: number; unscheduledMinutes: number; activeCount: number; weeklyHours: number | null; remainingMinutes: number | null;
  /** B37 (s4-api-contract.md §7): глобальна доступність людини; старий сервер не віддає. Нормалізувати через `normalizeAvailability`. */
  availability?: unknown }
export function isLead(role: TeamRole) { return role === 'owner' || role === 'manager'; }
export function isComplete(task: TeamTask) { return task.status === 'done' && (!task.reviewRequired || task.reviewState === 'approved'); }
/**
 * Контекст дзеркала Worksection (worksection-2way §D3): `wsEditors` зі
 * зведення проєкту. Без контексту (або проєкт без дзеркала) — як раніше.
 */
export interface TaskRightsContext { wsEditors?: readonly string[] | null }
/** WS-задача дзеркала, а людину не зіставлено з WS — лише перегляд. */
export function wsReadOnlyFor(task: TeamTask, userId: string, ctx?: TaskRightsContext): boolean {
  // Видалена у WS (archived) чи відключена задача вже не синхронізується —
  // сервер не обмежує її правила (worksection-2way §G3, policy `_mirror_task_error`).
  if (task.integrationArchiveReason === 'removed_at_source' || task.integration?.state === 'archived' || task.integration?.state === 'disconnected') return false;
  return task.integration?.provider === 'worksection' && Array.isArray(ctx?.wsEditors) && !ctx!.wsEditors!.map(String).includes(String(userId));
}
export function taskRights(task: TeamTask, role: TeamRole, userId: string, ctx?: TaskRightsContext) {
  if (wsReadOnlyFor(task, userId, ctx)) {
    return { lead: isLead(role), execute: false, plan: false, take: false, review: false, submit: false, subscribe: true };
  }
  const lead = isLead(role), member = role !== 'viewer', own = member && task.assigneeId === userId;
  return { lead, execute: own || lead, plan: lead || (own && task.createdBy === userId),
    take: member && !task.assigneeId, review: member && task.reviewerId === userId && task.reviewState === 'pending',
    submit: own, subscribe: true };
}
/**
 * Соло-проєкт (contracts/task-contract.md): єдиний активний (не viewer)
 * учасник — я. Кеш учасників має перевагу; поки він порожній — зведення
 * проєкту з `GET /projects/` (`member_count` + моя роль). Нічого не відомо —
 * НЕ соло: виконавця мовчки не ставимо. Задача, що піде у Worksection
 * (`toWorksection`), — теж ні: там виконавця визначає зіставлення людей.
 * Дзеркало веб lib/teamwork.ts і сервера `default_solo_assignee`.
 */
export interface SoloContext {
  members?: readonly { user: { id: number | string }; role: string }[] | null;
  memberCount?: number | null;
  role?: string | null;
  toWorksection?: boolean;
}
export function soloAssignee(ctx: SoloContext, userId: string | number | null | undefined): string | undefined {
  const uid = userId == null ? '' : String(userId);
  if (!uid || !ctx.role || ctx.role === 'viewer' || ctx.toWorksection) return undefined;
  const members = ctx.members ?? [];
  if (members.length) {
    const active = members.filter(m => m.role !== 'viewer');
    return active.length === 1 && String(active[0].user.id) === uid ? uid : undefined;
  }
  return ctx.memberCount === 1 ? uid : undefined;
}
/**
 * Задачу можна «Взяти собі»: виконувана задача проєкту без виконавця, я не
 * глядач. Тоді вкладка «Команда» потрібна й у соло-проєкті — інакше
 * непризначену задачу нема як зробити своєю (і в особистому її не видно).
 */
export function offersTake(task: Pick<TeamTask, 'projectId' | 'assigneeId' | 'backlogKind' | 'archivedAt' | 'deleted'>, role: string | null | undefined): boolean {
  return Boolean(task.projectId) && isExecutableTask(task) && !task.assigneeId && Boolean(role) && role !== 'viewer';
}
export function resultProblem(task: TeamTask): string | null {
  for (const required of task.resultRequirements ?? []) {
    if (required === 'summary' && !task.resultSummary?.trim()) return 'Опишіть результат роботи.';
    if (required === 'link' && !task.resultLinks?.length) return 'Додайте посилання на результат.';
    if (required === 'file' && !task.resultFiles?.length) return 'Додайте файл результату.';
  }
  return null;
}
export function myWork(tasks: readonly TeamTask[], userId: string, role: TeamRole = 'member') {
  const open = role === 'viewer' ? [] : tasks.filter(t => isExecutableTask(t) && !isComplete(t));
  return { assigned: open.filter(t => t.assigneeId === userId).sort((a,b) => (a.priorityLevel ?? 9) - (b.priorityLevel ?? 9) || (a.deadline ?? 'z').localeCompare(b.deadline ?? 'z')),
    reviews: open.filter(t => t.reviewerId === userId && t.reviewState === 'pending'),
    blockers: open.filter(t => (t.blocked && t.blockedById === userId) || (isLead(role) && t.reviewState === 'needs_reviewer')),
    available: open.filter(t => !t.assigneeId) };
}
export function progress(tasks: readonly TeamTask[], now = new Date()) {
  tasks = tasks.filter(isExecutableTask);
  const active = tasks.filter(t => !isComplete(t));
  return { total: tasks.length, done: tasks.length - active.length,
    blocked: active.filter(t => t.blocked).length,
    pending: active.filter(t => t.reviewState === 'pending').length,
    // Канонічне правило C2 (як isOverdue/веб lib/teamwork.ts): точний дедлайн —
    // з моменту, добовий — лише з наступної локальної доби.
    overdue: active.filter(t => isDeadlinePast(t, now)).length };
}
export function dependencyWarnings(task: TeamTask, tasks: readonly TeamTask[]) {
  return tasks.filter(t => task.dependencyIds?.includes(t.id) && !isComplete(t));
}
/** Stable global storage ID: preferences from different projects cannot collide. */
export function teamPreferencesId(projectId: string, userId: string): string {
  let hash = BigInt('14695981039346656037');
  for (const char of `${projectId}:${userId}`) {
    hash ^= BigInt(char.charCodeAt(0));
    hash = BigInt.asUintN(64, hash * BigInt('1099511628211'));
  }
  return `pref-${hash.toString(16)}`;
}

/** Preview how this edit affects the current week's capacity; never blocks saving. */
export function projectedRemaining(row: WorkloadRow, before: TeamTask, after: TeamTask, now = new Date()): number | null {
  if (row.remainingMinutes === null) return null;
  const end = new Date(now); end.setDate(end.getDate() + (7 - ((end.getDay() + 6) % 7))); end.setHours(0,0,0,0);
  // Доба дедлайну — локальна (голий YYYY-MM-DD як є), тиждень до понеділка.
  const endKey = localDateKey(end);
  const minutes = (task: TeamTask) => { const day = deadlineDayKey(task.deadline); return isExecutableTask(task) && task.assigneeId === row.userId && !isComplete(task) && day && day < endKey ? (task.estimatedMinutes ?? 0) : 0; };
  return row.remainingMinutes + minutes(before) - minutes(after);
}
