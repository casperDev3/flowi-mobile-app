/**
 * utils/taskToggle.ts — швидка відмітка «готово ↔ активне» (чекбокс задачі).
 *
 * Раніше правило жило лише в екрані Завдань (`app/(tabs)/index.tsx`), а
 * «Сьогодні», Завдання проєкту й «Всі (N)» мали власні урізані копії: без
 * наступної копії повторюваної задачі, без колонки статусу, без історії.
 * Тепер усі шляхи кличуть ці чисті функції:
 *   • колонка — за ВЛАСНИМ проєктом задачі (§3.7), а зняття «готово»
 *     повертає туди, звідки завершили (utils/taskCompletion.ts);
 *   • підзавдання закриваються на переході в done і відкриваються назад
 *     лише ті, що були відкриті;
 *   • історія — подія done/active (з reopen-інфо);
 *   • повторювана задача з дедлайном отримує наступну копію з
 *     детермінованим id (як веб і сервер).
 *
 * Запис (setTasks чи updateSynced) і права — на боці екрана.
 */
import { applyDeadlineFields, deadlineDayKey, nextOccurrenceDeadline } from './taskDeadline';
import { makeHistoryEvent, appendHistory } from './taskHistory';
import { nextOccurrenceId, nextRecurrenceDate } from './taskRecurrence';
import { reopenColumnId, reopenSubtasks, withReopenInfo } from './taskCompletion';
import {
  ACTIVE_COLUMN_ID,
  DONE_COLUMN_ID,
  mergeTaskStatusColumns,
  scopedColumnFor,
  type TaskStatusColumn,
} from './taskStatuses';
import { closeSubtasksOnDone, type Task as BaseTask } from './taskUtils';

/** Задача з (необов'язковим) правилом повтору — екрани оголошують її по-своєму. */
type Task = BaseTask & { recurrence?: Parameters<typeof nextRecurrenceDate>[1] };

/** Колонка за типом у просторі задачі; запасний варіант — особисті системні id. */
function fallbackColumnId(t: Task, columns: readonly TaskStatusColumn[], done: boolean): string | undefined {
  const scoped = scopedColumnFor(columns, t.projectId, done ? 'done' : 'todo')?.id;
  if (scoped) return scoped;
  // Легасі-проєкт без власних колонок: краще лишити поточну, ніж підставити
  // особисту колонку в чужий простір.
  if (t.projectId && t.kanbanColumnId) return t.kanbanColumnId;
  return done ? DONE_COLUMN_ID : ACTIVE_COLUMN_ID;
}

/** Та сама задача після тапу по чекбоксу (done ↔ active). */
export function toggledTask<T extends Task>(t: T, columns: readonly TaskStatusColumn[]): T {
  const done = t.status !== 'done';
  const fallback = fallbackColumnId(t, columns, done);
  if (done) {
    return closeSubtasksOnDone(t, {
      ...t,
      status: 'done',
      kanbanColumnId: fallback,
      history: withReopenInfo(appendHistory(t, 'done'), t),
    });
  }
  const scoped = mergeTaskStatusColumns([...columns], t.projectId);
  return {
    ...t,
    status: 'active',
    kanbanColumnId: (fallback ? reopenColumnId(t, scoped, fallback) : undefined) ?? fallback,
    subtasks: reopenSubtasks(t),
    history: appendHistory(t, 'active'),
  };
}

/**
 * Наступна копія повторюваної задачі, що саме зараз стає «готово».
 * null — задача не повторюється, без дедлайну, або копія вже є в `existing`.
 */
export function nextOccurrenceTask<T extends Task>(task: T, columns: readonly TaskStatusColumn[], existing: readonly Pick<Task, 'id'>[]): T | null {
  if (task.status !== 'active' || !task.recurrence || !task.deadline) return null;
  const rule = task.recurrence;
  const nextFields = nextOccurrenceDeadline(task, day => nextRecurrenceDate(day, rule));
  const nextDay = nextFields ? deadlineDayKey(nextFields.deadline) : null;
  const nextId = nextDay ? nextOccurrenceId(task.id, nextDay) : null;
  if (!nextFields || !nextId || existing.some(t => t.id === nextId)) return null;
  const created = makeHistoryEvent('created');
  const nextTask: T = {
    ...task,
    id: nextId,
    status: 'active',
    kanbanColumnId: scopedColumnFor(columns, task.projectId, 'todo')?.id ?? ACTIVE_COLUMN_ID,
    subtasks: task.subtasks.map(s => ({ ...s, done: false })),
    timeEntries: [],
    history: [created],
    createdAt: created.at,
  };
  // C5: копія не несе завершення, редагування чи здачі результату попередньої.
  delete nextTask.completedAt;
  delete nextTask.updatedAt;
  for (const field of ['reviewState', 'reviewFeedback', 'resultSummary', 'resultLinks', 'resultFiles'] as const) {
    delete (nextTask as Partial<T>)[field];
  }
  // worksection-2way §C2: копія задачі з Worksection — НОВА задача Flowi.
  // Звʼязок із WS (`integration`, `external*`, позначки архіву/відвʼязки)
  // ставить лише сервер: з ним створення відхиляється
  // (`integration_metadata_read_only`), а локально копія вдавала б WS-задачу.
  // Інші провайдери — без змін.
  if ((task as { integration?: { provider?: string } | null }).integration?.provider === 'worksection') {
    const copy = nextTask as Record<string, unknown>;
    for (const key of Object.keys(copy)) {
      if (key === 'integration' || key.startsWith('external') || key.startsWith('integration')) delete copy[key];
    }
  }
  applyDeadlineFields(nextTask, nextFields);
  return nextTask;
}

export interface ToggleResult<T extends Task = Task> {
  tasks: T[];
  /** Задача ДО відмітки (для undo); undefined — id не знайдено. */
  prev?: T;
  becameDone: boolean;
  /** Створена копія повторюваної задачі. */
  next?: T;
}

/** Відмітка в масиві: сама задача + наступна копія повтору. */
export function toggleTaskInList<T extends Task>(list: readonly T[], id: string, columns: readonly TaskStatusColumn[]): ToggleResult<T> {
  const prev = list.find(t => t.id === id);
  if (!prev) return { tasks: [...list], becameDone: false };
  const becameDone = prev.status !== 'done';
  const updated = list.map(t => (t.id === id ? toggledTask(t, columns) : t));
  const next = becameDone ? nextOccurrenceTask(prev, columns, list) : null;
  return next ? { tasks: [...updated, next], prev, becameDone, next } : { tasks: updated, prev, becameDone };
}

/**
 * «Скасувати» відмітку: відкочує ЛИШЕ те, що змінив чекбокс (статус, колонку,
 * прапорці підзавдань), а не підміняє задачу знімком — стор дописує завершену
 * сесію таймера вже після запису, і підміна стерла б її.
 */
export function restoreToggledTask<T extends Task>(t: T, snapshot: Task): T {
  if (t.id !== snapshot.id) return t;
  return {
    ...t,
    status: snapshot.status,
    kanbanColumnId: snapshot.kanbanColumnId,
    subtasks: t.subtasks.map(sub => {
      const before = snapshot.subtasks.find(x => x.id === sub.id);
      return before ? { ...sub, done: before.done } : sub;
    }),
    history: appendHistory(t, snapshot.status === 'done' ? 'done' : 'active'),
  };
}

/**
 * Undo для всього масиву: задачу відкотити. Копію повтору НЕ прибираємо (як і
 * раніше на екрані Завдань): id детермінований, тож повторне «Готово» дасть
 * ту саму копію, а видалення вже синхронізованої копії пішло б на сервер
 * тумбстоуном.
 */
export function undoToggleInList<T extends Task>(list: readonly T[], prev: Task | undefined): T[] {
  if (!prev) return [...list];
  return list.map(t => restoreToggledTask(t, prev));
}
