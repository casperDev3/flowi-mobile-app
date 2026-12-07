/**
 * store/day-activity-ops.ts — запис правок «Активності дня» у сховище.
 *
 * Арифметика — utils/dayActivityEdit.ts; тут лише шлях запису:
 *   1. 'tasks' і 'meetings' — `updateSynced` (read-modify-write під
 *      блокуванням ключа): зміни застосовуються до СВІЖОГО запису за id
 *      сесії, решта полів не чіпається. `updateSynced` сам штампує
 *      `updatedAt` зміненим записам (LWW, ревізії сервера) і маршрутизує
 *      проєктні записи в потік проєкту (resolveOutboxStream, §3.5), тож
 *      особисті й проєктні задачі йдуть тим самим шляхом.
 *   2. 'time_entries' — дзеркала підтягуються слідом (reconcileMirrors):
 *      видалене зникає (outbox DELETE = тумбстоун), змінене отримує нові
 *      межі. Інакше міграція на старті (migrateTaskSessionsToTimeEntries)
 *      побачила б розбіжність і повернула б час.
 */
import {
  applyToEntries,
  reconcileMirrors,
  type MirrorRecord,
  type SessionChange,
} from '@/utils/dayActivityEdit';
import type { Meeting } from '@/utils/meetings';
import type { Task } from '@/utils/taskUtils';

import { updateSynced } from './synced-storage';
import { MEETINGS_KEY, TASKS_KEY, TIME_ENTRIES_KEY } from './timer-ops';

export interface DayActivityWriteResult {
  tasks: boolean;
  meetings: boolean;
  timeEntries: boolean;
}

function groupBySource(changes: readonly SessionChange[], kind: SessionChange['kind']): Map<string, SessionChange[]> {
  const map = new Map<string, SessionChange[]>();
  for (const c of changes) {
    if (c.kind !== kind) continue;
    const list = map.get(c.sourceId) ?? [];
    list.push(c);
    map.set(c.sourceId, list);
  }
  return map;
}

/**
 * Застосувати зміни сесій. Помилка сховища летить нагору — екран показує її
 * і лишає аркуш відкритим.
 */
export async function applySessionChanges(changes: readonly SessionChange[]): Promise<DayActivityWriteResult> {
  const result: DayActivityWriteResult = { tasks: false, meetings: false, timeEntries: false };
  if (!changes.length) return result;
  const titles = new Map<string, { title: string; projectId?: string }>();
  // Дзеркала підтягуються ЛИШЕ за змінами, що справді лягли в запис-власник:
  // сесію могли видалити/змінити деінде між відкриттям аркуша й записом, і
  // тоді правити її дзеркало (чи створювати нове) — розсинхрон із графіком.
  const applied: SessionChange[] = [];
  const collect = (list: readonly SessionChange[], entries: readonly { id?: string }[] | undefined) => {
    const ids = new Set((entries ?? []).map(e => e?.id));
    for (const c of list) if (ids.has(c.before.id)) applied.push(c);
  };

  const byTask = groupBySource(changes, 'task');
  if (byTask.size) {
    await updateSynced<Task>(TASKS_KEY, tasks => {
      let touched = false;
      const next = tasks.map(task => {
        const list = task?.id ? byTask.get(task.id) : undefined;
        if (!list) return task;
        titles.set(`task:${task.id}`, { title: task.title ?? '', projectId: task.projectId });
        collect(list, task.timeEntries);
        const entries = applyToEntries(task.timeEntries, list);
        if (entries === task.timeEntries) return task;
        touched = true;
        return { ...task, timeEntries: entries };
      });
      result.tasks = touched;
      return touched ? next : tasks;
    });
  }

  const byMeeting = groupBySource(changes, 'meeting');
  if (byMeeting.size) {
    await updateSynced<Meeting>(MEETINGS_KEY, meetings => {
      let touched = false;
      const next = meetings.map(meeting => {
        const list = meeting?.id ? byMeeting.get(meeting.id) : undefined;
        if (!list) return meeting;
        titles.set(`meeting:${meeting.id}`, { title: meeting.title ?? '', projectId: meeting.projectId });
        collect(list, meeting.timeEntries);
        const entries = applyToEntries(meeting.timeEntries, list);
        if (entries === meeting.timeEntries) return meeting;
        touched = true;
        return { ...meeting, timeEntries: entries };
      });
      result.meetings = touched;
      return touched ? next : meetings;
    });
  }

  if (!applied.length) return result;
  await updateSynced<MirrorRecord>(TIME_ENTRIES_KEY, records => {
    const next = reconcileMirrors(records, applied, titles);
    result.timeEntries = next !== records;
    return next;
  });

  return result;
}
