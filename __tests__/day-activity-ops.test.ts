/**
 * store/day-activity-ops.ts — запис правок «Активності дня»: рядок задачі /
 * наради через updateSynced (свіжий updatedAt, решта полів ціла, outbox),
 * дзеркала в time_entries — слідом (видалене → DELETE в outbox).
 */
const mockStore = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async (k: string) => mockStore.get(k) ?? null),
  setItem: jest.fn(async (k: string, v: string) => { mockStore.set(k, v); }),
  removeItem: jest.fn(async (k: string) => { mockStore.delete(k); }),
  multiGet: jest.fn(async (keys: string[]) => keys.map(k => [k, mockStore.get(k) ?? null])),
}));

import { applySessionChanges } from '@/store/day-activity-ops';
import { clearRange, deleteSession, type SessionSource } from '@/utils/dayActivityEdit';

type Rec = Record<string, any>;
const read = <T,>(key: string): T => JSON.parse(mockStore.get(key) ?? 'null') as T;
const seed = (key: string, value: unknown) => mockStore.set(key, JSON.stringify(value));
const at = (d: number, h: number, m = 0) => new Date(2026, 10, d, h, m).toISOString();

const session = { id: 'task:t1-abc', startedAt: at(25, 21, 8), endedAt: at(26, 7, 47), duration: (10 * 60 + 39) * 60 };
const task = {
  id: 't1', title: 'Звіт', status: 'active', subtasks: [{ id: 's', title: 'x', done: false }],
  createdAt: '2026-11-01T00:00:00.000Z', updatedAt: '2026-11-01T00:00:00.000Z', projectId: 'P',
  timeEntries: [session, { id: 'other', startedAt: at(26, 9), endedAt: at(26, 10), duration: 3600 }],
};
const mirror = {
  id: 'timer_xyz', task: 'Звіт', taskId: 't1', projectId: 'P', duration: session.duration,
  date: session.endedAt, startedAt: session.startedAt, endedAt: session.endedAt,
};

beforeEach(() => mockStore.clear());

const source = (): SessionSource => ({ kind: 'task', id: 't1', title: 'Звіт', timeEntries: task.timeEntries });

it('trim: updates the embedded session and its mirror, keeps other fields, stamps updatedAt', async () => {
  seed('tasks', [task]);
  seed('time_entries', [mirror]);
  const { changes } = clearRange([source()], new Date(2026, 10, 26).getTime(), new Date(2026, 10, 26, 8).getTime());
  const res = await applySessionChanges(changes);
  expect(res).toEqual({ tasks: true, meetings: false, timeEntries: true });

  const stored = read<Rec[]>('tasks')[0];
  expect(stored.subtasks).toEqual(task.subtasks);
  expect(stored.projectId).toBe('P');
  expect(stored.updatedAt).not.toBe(task.updatedAt);
  expect(stored.timeEntries).toEqual([
    { id: session.id, startedAt: session.startedAt, endedAt: at(26, 0), duration: (2 * 60 + 52) * 60 },
    task.timeEntries[1],
  ]);
  expect(read<Rec[]>('time_entries')[0]).toMatchObject({ id: 'timer_xyz', endedAt: at(26, 0), duration: (2 * 60 + 52) * 60 });

  const outbox = read<Rec[]>('sync_outbox');
  expect(outbox.some(o => o.collection === 'tasks' && o.local_id === 't1' && !o.deleted)).toBe(true);
});

it('delete: removes the session and tombstones its mirror', async () => {
  seed('tasks', [task]);
  seed('time_entries', [mirror, { ...mirror, id: 'keep', taskId: 't2' }]);
  await applySessionChanges([deleteSession(source(), session.id)!]);
  expect(read<Rec[]>('tasks')[0].timeEntries.map((e: Rec) => e.id)).toEqual(['other']);
  expect(read<Rec[]>('time_entries').map(e => e.id)).toEqual(['keep']);
  const outbox = read<Rec[]>('sync_outbox');
  expect(outbox.some(o => o.collection === 'time_entries' && o.local_id === 'timer_xyz' && o.deleted)).toBe(true);
});

it('meeting session: patches the meeting row', async () => {
  seed('meetings', [{ id: 'm1', title: 'Стендап', date: '2026-11-26', time: '07:30', durationMinutes: 15, color: '#000', timeEntries: [session] }]);
  const src: SessionSource = { kind: 'meeting', id: 'm1', title: 'Стендап', timeEntries: [session] };
  const res = await applySessionChanges([deleteSession(src, session.id)!]);
  expect(res.meetings).toBe(true);
  expect(read<Rec[]>('meetings')[0]).toMatchObject({ id: 'm1', title: 'Стендап', timeEntries: [] });
});

it('no changes: writes nothing', async () => {
  expect(await applySessionChanges([])).toEqual({ tasks: false, meetings: false, timeEntries: false });
  expect(mockStore.size).toBe(0);
});

it('session already gone from the stored row: no mirror is touched or created', async () => {
  seed('tasks', [{ ...task, timeEntries: [task.timeEntries[1]] }]);
  seed('time_entries', [mirror]);
  const change = deleteSession(source(), session.id)!;
  const res = await applySessionChanges([change]);
  expect(res).toEqual({ tasks: false, meetings: false, timeEntries: false });
  expect(read<Rec[]>('time_entries')).toEqual([mirror]);
});
