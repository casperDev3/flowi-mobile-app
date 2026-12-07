/**
 * utils/wsTask.ts — правила задач дзеркального Worksection-проєкту
 * (flowi-server-app/docs/specs/worksection-2way.md §B, §C, §D, §G).
 *
 * Чисті функції. Той самий контракт, що й у веб `lib/ws-task.ts`:
 * `LEVEL_TO_WS` / `wsToLevel`, `isWsTask`, `wsCanEdit`. Сервер лишається
 * остаточним арбітром — тут лише те, що вирішує, ЯКИЙ контрол показати.
 *
 * Важливо: `isWsTask` дивиться лише на провайдера, тож задача legacy-
 * підключення Worksection (лише статус) теж під нього підпадає. Усе, що
 * стосується лише дзеркала (замки, «Завершити»/«Відвʼязати», add-only
 * коментарі, «лише в Flowi»), додатково вимагає `summary.integration`
 * проєкту — `isWsMirrorTask`.
 */
import type { ProjectIntegrationSummary, SummaryByProject } from './integrationDisplay';
import { liveWsSummaryFor, wsSummaryFor } from './integrationDisplay';

export type WsLevel = 0 | 1 | 2 | 3 | 4 | 5;

/** P0→10, P1→8, P2→6, P3→5, P4→3, P5→1, без пріоритету→0 (B2). */
export const LEVEL_TO_WS: Readonly<Record<WsLevel, number>> = Object.freeze({ 0: 10, 1: 8, 2: 6, 3: 5, 4: 3, 5: 1 });
export const NO_LEVEL_WS = 0;

export function levelToWs(level: number | null | undefined): number {
  if (level === null || level === undefined) return NO_LEVEL_WS;
  return (LEVEL_TO_WS as Record<number, number>)[level] ?? NO_LEVEL_WS;
}

/** 9–10→P0, 7–8→P1, 6→P2, 4–5→P3, 2–3→P4, 1→P5, 0/None→без пріоритету. */
export function wsToLevel(raw: number | null | undefined): WsLevel | null {
  if (raw === null || raw === undefined || !Number.isFinite(raw)) return null;
  const v = Math.round(raw);
  if (v >= 9) return 0;
  if (v >= 7) return 1;
  if (v === 6) return 2;
  if (v >= 4) return 3;
  if (v >= 2) return 4;
  if (v === 1) return 5;
  return null;
}

export interface WsTaskIntegration {
  provider: string;
  linkId?: string;
  state?: string;
  url?: string;
  errorCode?: string;
  pending?: boolean;
}

export interface WsTaskLike {
  id?: string;
  projectId?: string | null;
  integration?: WsTaskIntegration | null;
  integrationArchived?: boolean;
  integrationArchiveReason?: string;
  integrationUnlinked?: { provider: string; at?: string; url?: string } | null;
  localOnly?: boolean;
  externalPriority?: number | null;
  externalAssigneeLabel?: string;
}

export function isWsTask(task: WsTaskLike | null | undefined): boolean {
  return task?.integration?.provider === 'worksection';
}

/**
 * WS-задача проєкту з ЖИВОЮ дзеркальною привʼязкою (не legacy): зведення
 * проєкту не `disconnected`, а сама задача не архівна/не відключена. Лише
 * тоді діють замки полів, «Завершити»/«Відвʼязати», add-only коментарі й
 * права «лише зіставлені» — рівно там, де їх застосовує сервер.
 */
export function isWsMirrorTask(task: WsTaskLike | null | undefined, summaries: SummaryByProject): boolean {
  // `archived` — видалено у WS (§G3: `_mirror_task_error` пропускає, `task_link`
  // її не бачить); `disconnected` — привʼязку вимкнено / акаунт відключено.
  return !!liveWsSummaryFor(task, summaries);
}

/**
 * D3: чи може користувач редагувати WS-задачу. Проєкт без дзеркала (немає
 * `integration`) — без обмежень; дзеркало — лише зіставлені з WS люди.
 */
export function wsCanEdit(summary: ProjectIntegrationSummary | null | undefined, userId: string | null | undefined): boolean {
  if (!summary || summary.provider !== 'worksection') return true;
  if (summary.state === 'disconnected') return true;
  if (!userId) return false;
  return (summary.wsEditors ?? []).map(String).includes(String(userId));
}

/** Права на конкретну задачу: не WS-задача — завжди так. */
export function wsTaskEditable(task: WsTaskLike, summaries: SummaryByProject, userId: string | null | undefined): boolean {
  if (!isWsMirrorTask(task, summaries)) return true;
  return wsCanEdit(wsSummaryFor(task.projectId, summaries), userId);
}

/**
 * C4/D2: стан перемикача «Лише в Flowi» у формі нової задачі.
 * - `visible` — проєкт дзеркальний;
 * - `forced` — людина не зіставлена з WS: створити в WS не може, тож задача
 *   буде лише у Flowi і перемикач заблоковано ввімкненим.
 */
export function localOnlyToggleState(projectId: string | null | undefined, summaries: SummaryByProject, userId: string | null | undefined): { visible: boolean; forced: boolean } {
  const summary = wsSummaryFor(projectId, summaries);
  if (!summary || summary.state === 'disconnected') return { visible: false, forced: false };
  return { visible: true, forced: !wsCanEdit(summary, userId) };
}

/**
 * Поля нової задачі для `localOnly`: лише `true` або відсутнє (B1), ніколи
 * `false` — сервер відхиляє будь-яку зміну ключа після створення.
 */
export function localOnlyCreateFields(projectId: string | null | undefined, summaries: SummaryByProject, userId: string | null | undefined, chosen: boolean): { localOnly?: true } {
  const { visible, forced } = localOnlyToggleState(projectId, summaries, userId);
  if (!visible) return {};
  return forced || chosen ? { localOnly: true } : {};
}

/**
 * B3.2: поля, які на WS-задачі дзеркала не можна змінювати після створення.
 * Клієнт ховає/блокує їх контроли; сервер відповідає `external_fields_read_only`.
 */
export const WS_MIRROR_READ_ONLY_FIELDS: readonly string[] = Object.freeze([
  'description', 'subtasks', 'externalChecklist', 'startDate', 'externalPriority',
  'externalAssigneeLabel', 'externalParentId', 'integration', 'localOnly', 'parentTaskId', 'assignedToMe',
]);

/**
 * Повний набір read-only ключів для пари записів: фіксований список плюс
 * будь-який `external*` (сервер, `policy.read_only_fields`, бере всі
 * `external*` зі старого й нового запису).
 */
function readOnlyKeys(before: Record<string, unknown>, after: Record<string, unknown>): string[] {
  const keys = new Set<string>(WS_MIRROR_READ_ONLY_FIELDS);
  for (const k of [...Object.keys(before), ...Object.keys(after)]) if (k.startsWith('external')) keys.add(k);
  return [...keys];
}

/** Поля, які патч змінив серед read-only — порожньо, якщо патч дозволений. */
export function wsReadOnlyViolations(before: Record<string, unknown>, after: Record<string, unknown>): string[] {
  return readOnlyKeys(before, after).filter(key => JSON.stringify(before[key]) !== JSON.stringify(after[key]));
}

/**
 * Скидає зміни read-only полів у патчі WS-задачі (напр. `closeSubtasksOnDone`
 * закриває пункти чекліста при «Завершити», а `subtasks` WS-задачі змінювати
 * не можна — інакше весь запис відхилять). Інші поля лишаються.
 */
export function wsKeepReadOnly<T extends Record<string, unknown>>(before: T, after: T): T {
  const next: Record<string, unknown> = { ...after };
  for (const key of readOnlyKeys(before, after)) {
    if (key in before) next[key] = before[key];
    else delete next[key];
  }
  return next as T;
}

/** G4: масове видалення пропускає WS-задачі дзеркала. */
export function splitWsDeletable<T extends WsTaskLike>(tasks: readonly T[], summaries: SummaryByProject): { deletable: T[]; skipped: T[] } {
  const deletable: T[] = [];
  const skipped: T[] = [];
  for (const t of tasks) (isWsDeleteBlocked(t, summaries) ? skipped : deletable).push(t);
  return { deletable, skipped };
}

/**
 * G4: на WS-задачі дзеркала видалення замінено «Завершити» / «Відвʼязати».
 * Legacy-підключення поводиться як раніше (видалення відхиляє сервер), тож
 * тут лише дзеркало. Відвʼязана задача (`integration` прибрано) — звичайна.
 */
export function isWsDeleteBlocked(task: WsTaskLike, summaries: SummaryByProject): boolean {
  // «Видалено у WS» (archived) і вимкнена привʼязка сервер дозволяє видаляти.
  return isWsMirrorTask(task, summaries);
}

/** Стан бейджа WS на задачі. */
export type WsBadgeState = 'synced' | 'pending' | 'conflict' | 'error' | 'removed';

export function wsBadgeState(task: WsTaskLike): WsBadgeState | null {
  if (task.integrationArchiveReason === 'removed_at_source') return 'removed';
  if (!isWsTask(task)) return null;
  const i = task.integration!;
  if (i.errorCode) return 'error';
  if (i.state === 'conflict') return 'conflict';
  if (i.pending || i.state === 'pending_create') return 'pending';
  return 'synced';
}

/** Безпечне посилання на задачу у WS (лише http/https). */
export function wsTaskUrl(task: WsTaskLike): string | null {
  const url = task.integration?.url ?? task.integrationUnlinked?.url;
  return typeof url === 'string' && /^https?:\/\//i.test(url) ? url : null;
}

/** Сирий WS-пріоритет для підказки «WS: 7», або null. */
export function wsRawPriority(task: WsTaskLike): number | null {
  return typeof task.externalPriority === 'number' && Number.isFinite(task.externalPriority) ? task.externalPriority : null;
}

/**
 * B4: пікер виконавця на WS-задачі — лише зіставлені учасники. Не дзеркало
 * — список без змін.
 */
export function wsAssignableMembers<M extends { id: string | number }>(members: readonly M[], summary: ProjectIntegrationSummary | null | undefined): M[] {
  if (!summary || summary.provider !== 'worksection') return [...members];
  const editors = new Set((summary.wsEditors ?? []).map(String));
  return members.filter(m => editors.has(String(m.id)));
}

/**
 * Дзеркальний акаунт: відповідь `GET /?flow=ws_mirror` додає `people_summary`
 * (A2). Сервер, що ще не знає `flow`, повернув би всі підключення — без цієї
 * ознаки legacy-підключення не прийняли б за дзеркало.
 */
export function isWsMirrorConnection(c: { people_summary?: unknown; provider?: string }): boolean {
  return !!c && typeof c.people_summary === 'object' && c.people_summary !== null && (c.provider === undefined || c.provider === 'worksection');
}

/**
 * Для списку задач після правки: WS-задачі дзеркала повертають read-only
 * поля з `before` (див. `wsKeepReadOnly`). Решта — без змін. Нові записи
 * (немає в `before`) не чіпаємо: поля створення пише клієнт.
 */
export function guardWsTasks<T extends WsTaskLike & { id: string }>(before: readonly T[], after: T[], summaries: SummaryByProject): T[] {
  const prev = new Map(before.map(t => [t.id, t]));
  let changed = false;
  const out = after.map(t => {
    const old = prev.get(t.id);
    if (!old || old === t || !isWsMirrorTask(old, summaries)) return t;
    changed = true;
    return wsKeepReadOnly(old as unknown as Record<string, unknown>, t as unknown as Record<string, unknown>) as unknown as T;
  });
  return changed ? out : after;
}

/**
 * Останній рубіж перед відправкою мутації проєкту (`store/project-sync.ts`):
 * екрани поза картками дзеркала (група задач, беклог, «Моя робота», дошка
 * команди тощо) пишуть задачу звичайними правилами — напр. «готово» закриває
 * чекліст. Для WS-задачі живої привʼязки сервер відхилив би ВЕСЬ запис
 * (`external_fields_read_only`), тож read-only поля повертаються до останньої
 * серверної версії (`serverBase`, `recovery_base`). Нова задача (немає
 * бази), legacy, «Лише в Flowi», вимкнена привʼязка — без змін.
 */
export function wsGuardOutgoingTask<T extends Record<string, unknown>>(
  projectId: string,
  data: T,
  serverBase: Record<string, unknown> | null | undefined,
  summaries: SummaryByProject,
): T {
  if (!serverBase || typeof serverBase !== 'object') return data;
  if (!isWsMirrorTask({ ...(serverBase as WsTaskLike), projectId }, summaries)) return data;
  if (!wsReadOnlyViolations(serverBase, data).length) return data;
  return wsKeepReadOnly(serverBase as T, data);
}

/**
 * D3: контекст прав `taskRights(…, ctx)` для задачі — `{ wsEditors }` лише для
 * WS-задачі живої привʼязки, інакше undefined (звичайні правила ролей). Один
 * помічник для всіх екранів простору проєкту (Завдання, «Моя робота», беклог,
 * архів, група задач), щоб незіставлена людина ніде не отримала право правки.
 */
export function wsRightsContext(task: WsTaskLike, summaries: SummaryByProject): { wsEditors: string[] } | undefined {
  const summary = liveWsSummaryFor(task, summaries);
  return summary ? { wsEditors: (summary.wsEditors ?? []).map(String) } : undefined;
}

/**
 * G4: деструктивна дія рядка (свайп / кнопка). WS-задача дзеркала — лише
 * «Відвʼязати» (сервер дає її зіставленим з правом `execute`), звичайна —
 * «Видалити» для ліда з правом `execute`. `canExecute` уже з WS-контекстом.
 */
export function wsRowDestructiveAction(task: WsTaskLike, summaries: SummaryByProject, rights: { canExecute: boolean; lead: boolean }): 'unlink' | 'delete' | null {
  if (isWsDeleteBlocked(task, summaries)) return rights.canExecute ? 'unlink' : null;
  return rights.canExecute && rights.lead ? 'delete' : null;
}

/**
 * C4 для шляхів створення без форми (рядок нотатки → задача, обговорення →
 * задача, перенесення задачі в дзеркальний проєкт): що станеться з задачею.
 * `ws` — піде у Worksection (типово), `local` — лишиться у Flowi (вибір
 * «Лише в Flowi» або людина не зіставлена), null — проєкт не дзеркальний.
 */
export function wsCreateHint(projectId: string | null | undefined, summaries: SummaryByProject, userId: string | null | undefined, chosen = false): 'ws' | 'local' | null {
  const { visible, forced } = localOnlyToggleState(projectId, summaries, userId);
  if (!visible) return null;
  return forced || chosen ? 'local' : 'ws';
}

/**
 * Перенесення наявної задачі в інший проєкт — для сервера це СТВОРЕННЯ в
 * цільовому проєкті: у дзеркальному `localOnly` ставиться за тими ж
 * правилами, що й у формі (незіставленому — примусово, інакше сервер
 * відхилив би запис `ws_user_not_mapped`), а старе значення ключа з іншого
 * проєкту не переноситься. Не дзеркальний проєкт — задача без змін.
 */
export function withWsCreateFields<T extends { localOnly?: boolean }>(task: T, targetProjectId: string | null | undefined, summaries: SummaryByProject, userId: string | null | undefined, chosen = false): T {
  if (!localOnlyToggleState(targetProjectId, summaries, userId).visible) return task;
  const { localOnly: _old, ...rest } = task;
  return { ...rest, ...localOnlyCreateFields(targetProjectId, summaries, userId, chosen) } as T;
}
