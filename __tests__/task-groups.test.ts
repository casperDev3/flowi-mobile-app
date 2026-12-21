/**
 * __tests__/task-groups.test.ts — групи задач (utils/taskGroups.ts), паритет із веб lib/task-groups.test.mjs.
 */
import { SYNC_ARRAY_KEYS } from '@/store/sync-contract';
import { PROJECT_COLLECTIONS } from '@/utils/projectStream';
import {
  buildTaskGroup,
  normalizeTaskGroup,
  normalizeTaskGroups,
  planGroupStart,
  taskGroupStats,
  tasksOfGroup,
  withTasksAdded,
  withTasksRemoved,
} from '@/utils/taskGroups';

const now = new Date('2026-12-21T10:00:00Z');
const task = (id: string, status: 'active' | 'done' = 'active', extra: Record<string, unknown> = {}) =>
  ({ id, title: id, status, subtasks: [], ...extra }) as any;

test('task_groups — особиста колекція синку, не проєктна', () => {
  expect(SYNC_ARRAY_KEYS).toContain('task_groups');
  expect(PROJECT_COLLECTIONS as readonly string[]).not.toContain('task_groups');
});

test('normalize: битий запис відкидається, сміття в taskIds прибирається', () => {
  expect(normalizeTaskGroup(null)).toBeNull();
  expect(normalizeTaskGroup({ name: 'x' })).toBeNull();
  const group = normalizeTaskGroup({ id: 'g', name: '  ', taskIds: ['a', 'a', 5, '', 'b'] })!;
  expect(group.name).toBe('Без назви');
  expect(group.taskIds).toEqual(['a', 'b']);
});

test('порядок і створення', () => {
  expect(normalizeTaskGroups([{ id: 'c', name: 'C', order: 2 }, { id: 'a', name: 'A', order: 0 }]).map(g => g.id)).toEqual(['a', 'c']);
  const first = buildTaskGroup({ name: ' Ранок ', taskIds: ['a', 'a'] }, [], now, 'g1');
  expect(first).toMatchObject({ name: 'Ранок', order: 0, taskIds: ['a'] });
  expect(buildTaskGroup({ name: 'B' }, [{ ...first, order: 4 }], now, 'g2').order).toBe(5);
});

test('додати / прибрати задачі', () => {
  const group = buildTaskGroup({ name: 'G', taskIds: ['a'] }, [], now, 'g');
  expect(withTasksAdded(group, ['a', 'b'], now)!.taskIds).toEqual(['a', 'b']);
  expect(withTasksAdded(group, ['a'], now)).toBeNull();
  expect(withTasksRemoved({ ...group, taskIds: ['a', 'b'] }, ['a'], now)!.taskIds).toEqual(['b']);
  expect(withTasksRemoved(group, ['z'], now)).toBeNull();
});

test('задачі групи, статистика, план «Запустити всі»', () => {
  const map = new Map([['b', task('b')], ['a', task('a')]]);
  expect(tasksOfGroup({ id: 'g', name: 'G', taskIds: ['b', 'gone', 'a'] }, map).map(t => t.id)).toEqual(['b', 'a']);
  expect(taskGroupStats([task('a'), task('b', 'done'), task('c')], new Set(['c']))).toEqual({ total: 3, done: 1, running: 1, startable: 1 });
  const tasks = [task('a'), task('b', 'done'), task('c'), task('d', 'active', { projectId: 'p' })];
  const timers = [{ id: 'task:c', taskId: 'c', startedAt: 'x' }, { id: 'task:x', taskId: 'x', startedAt: 'x' }] as any;
  const plan = planGroupStart({}, tasks, timers, t => t.projectId !== 'p');
  expect(plan.start.map(t => t.id)).toEqual(['a']);
  expect(plan.skipped).toBe(1);
  expect(planGroupStart({ stopOthersOnStart: true }, tasks, timers, () => true).stopTaskIds).toEqual(['x']);
});
