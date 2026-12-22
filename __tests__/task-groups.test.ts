/**
 * __tests__/task-groups.test.ts — групи задач (utils/taskGroups.ts), паритет із веб lib/task-groups.test.mjs.
 */
import { SYNC_ARRAY_KEYS } from '@/store/sync-contract';
import { applyTaskScope, filterTasksForList, type TaskListQuery } from '@/utils/taskListView';
import { mergeTaskStatusColumns } from '@/utils/taskStatuses';
import { formatTaskMarkdown } from '@/utils/taskMarkdown';
import { PROJECT_COLLECTIONS } from '@/utils/projectStream';
import {
  buildTaskGroup,
  groupNeedsStopInMenu,
  groupTimerAction,
  normalizeTaskGroup,
  normalizeTaskGroups,
  periodGroupView,
  planGroupStart,
  taskGroupMarkdown,
  taskGroupsForPeriod,
  taskGroupStats,
  tasksOfGroup,
  withTasksAdded,
  withTasksMovedTo,
  withTasksRemoved,
  type TaskGroup,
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

test('«Запустити всі» з stopOthersOnStart не зупиняє учасника групи поза періодом', () => {
  const timers = [{ id: 'task:out', taskId: 'out', startedAt: 'x' }, { id: 'task:x', taskId: 'x', startedAt: 'x' }] as any;
  // Стартуємо лише задачі періоду (a), але «свої» — уся група (a + out).
  const plan = planGroupStart({ stopOthersOnStart: true, taskIds: ['a', 'out'] }, [task('a')], timers, () => true);
  expect(plan.start.map(t => t.id)).toEqual(['a']);
  expect(plan.stopTaskIds).toEqual(['x']);
});

test('▶ лишається, поки є що запустити, навіть коли частина таймерів уже йде', () => {
  // a — іде, b — можна запустити: «Таймер усім» стартує лише b, без зупинок у групі.
  const tasks = [task('a'), task('b')];
  const timers = [{ id: 'task:a', taskId: 'a', startedAt: 'x' }] as any;
  const plan = planGroupStart({ stopOthersOnStart: true, taskIds: ['a', 'b'] }, tasks, timers, () => true);
  expect(plan.start.map(t => t.id)).toEqual(['b']);
  expect(plan.stopTaskIds).toEqual([]);
  expect(plan.skipped).toBe(0);
  const mixed = taskGroupStats(tasks, new Set(['a']));
  expect(groupTimerAction(mixed)).toBe('start');
  expect(groupNeedsStopInMenu(mixed)).toBe(true);
  // Усе незавершене йде — ■.
  const allRunning = taskGroupStats([task('a'), task('c', 'done')], new Set(['a']));
  expect(groupTimerAction(allRunning)).toBe('stop');
  expect(groupNeedsStopInMenu(allRunning)).toBe(false);
  // Нічого не йде й нема що запускати — вимкнений ▶.
  const idle = taskGroupStats([task('c', 'done')], new Set());
  expect(groupTimerAction(idle)).toBe('start');
  expect(groupNeedsStopInMenu(idle)).toBe(false);
});

test('перенесення в групу: додає в цільову й прибирає з інших', () => {
  const a: TaskGroup = { id: 'a', name: 'A', taskIds: ['t1', 't2'] };
  const b: TaskGroup = { id: 'b', name: 'B', taskIds: ['t3'] };
  const c: TaskGroup = { id: 'c', name: 'C', taskIds: ['t9'] };
  const next = withTasksMovedTo([a, b, c], 'b', ['t1'], now);
  expect(next.map(g => g.taskIds)).toEqual([['t2'], ['t3', 't1'], ['t9']]);
  expect(next[2]).toBe(c); // незмінена група — той самий обʼєкт
});

describe('групи за періодом — той самий набір, що список дня', () => {
  const COLUMNS = mergeTaskStatusColumns([]);
  // Вівторок, 22 вересня 2026.
  const NOW = new Date(2026, 8, 22, 10, 0, 0);
  const day = (offset: number) => new Date(2026, 8, 22 + offset, 12, 0, 0).toISOString();
  const mk = (id: string, extra: Record<string, unknown> = {}) =>
    ({ id, title: id, status: 'active', subtasks: [], createdAt: day(-3), ...extra }) as any;
  const TASKS = [
    mk('today', { deadline: day(0) }),
    mk('overdue', { deadline: day(-2) }),
    mk('tomorrow', { deadline: day(1) }),
    mk('in3', { deadline: day(3) }),
    mk('undated'),
    // Закрита сьогодні — у денному списку (група «Готово») лишається.
    mk('doneToday', { status: 'done', deadline: day(0), updatedAt: NOW.toISOString(), history: [{ type: 'done', at: NOW.toISOString() }] }),
    mk('doneOld', { status: 'done', deadline: day(-5), updatedAt: day(-5), history: [{ type: 'done', at: day(-5) }] }),
  ];
  // Вікно «свіжо закритого» рахується від годинника — фіксуємо його на NOW.
  beforeAll(() => { jest.useFakeTimers({ now: NOW }); });
  afterAll(() => { jest.useRealTimers(); });
  const byId = new Map(TASKS.map(t => [t.id, t]));
  const Q: TaskListQuery = {
    filter: 'active', sort: 'status', scope: 'today', search: '', projectId: null,
    priorities: [], dateFilter: null, month: new Date(2026, 8, 1),
  };
  /** id задач, які показав би список дня — саме так їх бере екран (filtered). */
  const periodIds = (q: Partial<TaskListQuery>) => {
    const query = { ...Q, ...q };
    return new Set(applyTaskScope(filterTasksForList(TASKS, query), query, COLUMNS, NOW, NOW).map(t => t.id));
  };
  const groups: TaskGroup[] = [
    { id: 'g1', name: 'Сьогоднішня', taskIds: ['today', 'tomorrow', 'gone'] },
    { id: 'g2', name: 'Завтрашня', taskIds: ['tomorrow', 'in3'] },
    { id: 'g3', name: 'Без дат', taskIds: ['undated'] },
  ];

  test('«Сьогодні»: видно лише групи з задачами дня; решта — «поза періодом»', () => {
    const views = taskGroupsForPeriod(groups, byId, periodIds({ scope: 'today' }));
    expect(views.map(v => v.group.id)).toEqual(['g1']);
    expect(views[0].period.map(t => t.id)).toEqual(['today']);
    expect(views[0].outside.map(t => t.id)).toEqual(['tomorrow']); // висячий 'gone' не рахується
  });

  test('«Завтра» і «Всі» — інший набір груп', () => {
    const tomorrow = taskGroupsForPeriod(groups, byId, periodIds({ scope: 'all', period: 'tomorrow' }));
    expect(tomorrow.map(v => v.group.id)).toEqual(['g1', 'g2']);
    expect(tomorrow[1].period.map(t => t.id)).toEqual(['tomorrow']);
    expect(tomorrow[1].outside.map(t => t.id)).toEqual(['in3']);
    expect(taskGroupsForPeriod(groups, byId, periodIds({ scope: 'all' })).map(v => v.group.id)).toEqual(['g1', 'g2', 'g3']);
  });

  test('виконана сьогодні — у періоді (лічильник done/total); hideDone ховає її з показу', () => {
    const g: TaskGroup = { id: 'g', name: 'G', taskIds: ['today', 'doneToday'] };
    const ids = periodIds({ scope: 'today' });
    expect(ids.has('doneToday')).toBe(true);
    const view = periodGroupView(g, byId, ids);
    expect(view.period.map(t => t.id)).toEqual(['today', 'doneToday']);
    expect(view.shown.map(t => t.id)).toEqual(['today', 'doneToday']);
    expect(periodGroupView({ ...g, hideDone: true }, byId, ids).shown.map(t => t.id)).toEqual(['today']);
  });

  test('давно закрита випадає зі списку дня — і з періоду групи (лічильник і «Повернути» — по періоду)', () => {
    const g: TaskGroup = { id: 'g', name: 'G', taskIds: ['today', 'doneOld'] };
    const view = periodGroupView(g, byId, periodIds({ scope: 'today' }));
    expect(view.period.map(t => t.id)).toEqual(['today']);
    expect(view.outside.map(t => t.id)).toEqual(['doneOld']);
    expect(taskGroupStats(view.period, new Set())).toMatchObject({ total: 1, done: 0 });
  });
});

test('копіювання групи: заголовок і задачі форматом одиночного копіювання через порожній рядок', () => {
  const labels = { project: 'Проєкт', sprint: 'Спринт', status: 'Статус', deadline: 'Дедлайн', subtasks: 'Підзавдання' };
  const fmt = (t: { title: string; deadline?: string }) => formatTaskMarkdown(t, { statusLabel: 'До роботи' }, labels);
  const md = taskGroupMarkdown(' Ранок ', [{ title: 'Кава' }, { title: 'Пошта', deadline: '2026-12-22' }], fmt);
  expect(md).toBe('## Ранок\n\n**Кава**\nСтатус: До роботи\n\n**Пошта**\nСтатус: До роботи · Дедлайн: 22.12');
  expect(taskGroupMarkdown('G', [], fmt)).toBe('## G');
});
