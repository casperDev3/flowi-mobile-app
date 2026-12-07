/**
 * worksection-2way §I5 (мобільний): предикат видимості WS-задач, defaultView,
 * фільтр «Мої» і поля картки. Ті самі кейси, що й веб
 * `lib/integration-display.test.mjs`.
 */
import {
  DEFAULT_WS_DISPLAY, isWsTaskVisibleIn, normalizeDisplay, summariesByProject,
  wsCardFieldVisible, wsDefaultMineFilter, wsInitialView, type ProjectIntegrationSummary,
} from '../utils/integrationDisplay';

const summary = (display: Record<string, unknown> = {}): ProjectIntegrationSummary => ({
  provider: 'worksection', connectionId: 'c1', sourceId: 's1', label: 'Acme · Сайт',
  url: 'https://acme.worksection.com/project/1/', state: 'active', errorCode: '', conflicts: 0,
  display: display as ProjectIntegrationSummary['display'], wsEditors: ['17'], isAccountOwner: false,
});
const wsTask = { projectId: 'p-1', integration: { provider: 'worksection' } };

describe('normalizeDisplay', () => {
  it('fills defaults and drops unknown keys/values', () => {
    expect(normalizeDisplay(undefined)).toEqual(DEFAULT_WS_DISPLAY);
    expect(normalizeDisplay({ filter: 'weird', defaultView: 'gantt', showInHome: 'no', extra: 1 })).toEqual(DEFAULT_WS_DISPLAY);
    expect(normalizeDisplay({ cardFields: ['deadline', 'bogus', 'externalPriority'] }).cardFields).toEqual(['deadline', 'externalPriority']);
  });
});

describe('isWsTaskVisibleIn', () => {
  it('always shows non-WS tasks and WS tasks of unbound projects', () => {
    const s = { 'p-1': summary({ showInTasks: false, showInHome: false, showInCalendar: false }) };
    expect(isWsTaskVisibleIn({ projectId: 'p-1' }, 'tasks', s)).toBe(true);
    expect(isWsTaskVisibleIn({ projectId: 'p-1', integration: { provider: 'trello' } }, 'home', s)).toBe(true);
    expect(isWsTaskVisibleIn({ projectId: 'p-2', integration: { provider: 'worksection' } }, 'calendar', s)).toBe(true);
  });
  it('honours each showIn* toggle on its own surface', () => {
    const s = { 'p-1': summary({ showInTasks: false, showInHome: true, showInCalendar: false }) };
    expect(isWsTaskVisibleIn(wsTask, 'tasks', s)).toBe(false);
    expect(isWsTaskVisibleIn(wsTask, 'home', s)).toBe(true);
    expect(isWsTaskVisibleIn(wsTask, 'calendar', s)).toBe(false);
  });
  it('a disabled binding or a task removed in WS is ordinary — never hidden by display options', () => {
    const hidden = { showInTasks: false, showInHome: false, showInCalendar: false };
    const off = { 'p-1': { ...summary(hidden), state: 'disconnected' } };
    for (const surface of ['tasks', 'home', 'calendar'] as const) expect(isWsTaskVisibleIn(wsTask, surface, off)).toBe(true);
    const s = { 'p-1': summary(hidden) };
    expect(isWsTaskVisibleIn({ projectId: 'p-1', integration: { provider: 'worksection', state: 'archived' }, integrationArchiveReason: 'removed_at_source' }, 'tasks', s)).toBe(true);
    expect(isWsTaskVisibleIn({ projectId: 'p-1', integration: { provider: 'worksection', state: 'disconnected' } }, 'home', s)).toBe(true);
  });
  it('defaults to visible everywhere', () => {
    const s = { 'p-1': summary() };
    for (const surface of ['tasks', 'home', 'calendar'] as const) expect(isWsTaskVisibleIn(wsTask, surface, s)).toBe(true);
  });
});

describe('defaultView and filter', () => {
  const map = (v: 'list' | 'kanban' | 'timeline') => (v === 'kanban' ? 'board' : v);
  it('saved view wins, then defaultView, then fallback', () => {
    expect(wsInitialView(summary({ defaultView: 'kanban' }), 'list', 'list', map)).toBe('list');
    expect(wsInitialView(summary({ defaultView: 'kanban' }), null, 'list', map)).toBe('board');
    expect(wsInitialView(summary({ defaultView: 'timeline' }), undefined, 'list', map)).toBe('timeline');
    expect(wsInitialView(null, null, 'list', map)).toBe('list');
  });
  it('filter=mine preselects «Мої»', () => {
    expect(wsDefaultMineFilter(summary({ filter: 'mine' }))).toBe(true);
    expect(wsDefaultMineFilter(summary())).toBe(false);
    expect(wsDefaultMineFilter(null)).toBe(false);
  });
});

describe('card fields', () => {
  it('limits WS task cards to the chosen fields', () => {
    const s = { 'p-1': summary({ cardFields: ['deadline'] }) };
    expect(wsCardFieldVisible(wsTask, 'deadline', s)).toBe(true);
    expect(wsCardFieldVisible(wsTask, 'assignee', s)).toBe(false);
    expect(wsCardFieldVisible(wsTask, 'wsLink', s)).toBe(false);
  });
  it('leaves non-WS cards unchanged and never shows WS-only fields there', () => {
    const s = { 'p-1': summary({ cardFields: [] }) };
    expect(wsCardFieldVisible({ projectId: 'p-1' }, 'assignee', s)).toBe(true);
    expect(wsCardFieldVisible({ projectId: 'p-1' }, 'wsLink', s)).toBe(false);
  });
});

it('summariesByProject keeps only projects with an integration (offline cache shape)', () => {
  const list = [{ id: 'p-1', integration: summary() }, { id: 'p-2', integration: null }, { id: 'p-3' }];
  expect(Object.keys(summariesByProject(list))).toEqual(['p-1']);
  expect(summariesByProject(undefined)).toEqual({});
});
