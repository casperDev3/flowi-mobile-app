/**
 * worksection-2way, мобільні прогалини (29.11.2026):
 *  1. екрани поза початковим списком (група задач, «Моя робота»/огляд,
 *     беклог/архів, хост картки) — права з WS-контекстом, «Відвʼязати»
 *     замість «Видалити»;
 *  2. `defaultView=timeline` веде на гілку «Таймлайн» «Завдань» проєкту;
 *  4. WsTaskBadge — кольори з токенів теми (світла/темна);
 *  5. інші шляхи створення (нотатка → задача, рядок нотатки, обговорення,
 *     перенесення в дзеркальний проєкт) — «Лише в Flowi» за правилами форми.
 * (Пункт 3 — тексти кодів — у integration-errors.test.ts.)
 */
import fs from 'fs';
import path from 'path';
import React from 'react';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { create, act } = require('react-test-renderer') as any;

import { theme } from '../constants/theme';
import { allTranslations } from '../store/translations';
import type { ProjectIntegrationSummary } from '../utils/integrationDisplay';
import { wsProjectViewOverride, wsTimelineOffered } from '../utils/integrationDisplay';
import { taskRights, wsReadOnlyFor, type TeamTask } from '../utils/teamwork';
import { localOnlyCreateFields, withWsCreateFields, wsCreateHint, wsRightsContext, wsRowDestructiveAction } from '../utils/wsTask';

let mockScheme: 'light' | 'dark' = 'light';
jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(async () => null), setItem: jest.fn(async () => {}), removeItem: jest.fn(async () => {}), multiGet: jest.fn(async () => []), getAllKeys: jest.fn(async () => []) } }));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: () => null }));
jest.mock('@/store/auth', () => ({ useAuth: () => ({ user: { id: '17' } }) }));
jest.mock('@/hooks/use-project-integrations', () => ({ useProjectIntegrations: () => ({}) }));
jest.mock('@/hooks/use-color-scheme', () => ({ useColorScheme: () => mockScheme }));
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('@/store/api', () => ({ apiFetch: jest.fn(), ApiError: class extends Error {} }));

const h = allTranslations.uk.integrationsHub;
const root = path.join(__dirname, '..');
const src = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

const summary = (extra: Partial<ProjectIntegrationSummary> = {}): ProjectIntegrationSummary => ({
  provider: 'worksection', connectionId: 'c1', sourceId: 's1', label: 'Acme · Сайт', state: 'active',
  wsEditors: ['17'], display: {}, ...extra,
});
const summaries = { p1: summary() };
const wsTask = (extra: Partial<TeamTask> = {}): TeamTask => ({
  id: 't1', title: 'WS', projectId: 'p1', status: 'active', assigneeId: '23', createdBy: '23',
  integration: { provider: 'worksection', state: 'synced' }, ...extra,
});

describe('1. права й деструктивні дії поза картками дзеркала', () => {
  it('wsRightsContext: лише WS-задача живої привʼязки отримує wsEditors', () => {
    expect(wsRightsContext(wsTask(), summaries)).toEqual({ wsEditors: ['17'] });
    expect(wsRightsContext({ ...wsTask(), integration: null }, summaries)).toBeUndefined();
    expect(wsRightsContext(wsTask(), { p1: summary({ state: 'disconnected' }) })).toBeUndefined();
    expect(wsRightsContext({ ...wsTask(), integrationArchiveReason: 'removed_at_source' }, summaries)).toBeUndefined();
  });

  it('незіставлений лід не виконує, не відвʼязує й не видаляє WS-задачу; зіставлений — лише відвʼязує', () => {
    const task = wsTask();
    const unmapped = taskRights(task, 'owner', '99', wsRightsContext(task, summaries));
    expect(wsReadOnlyFor(task, '99', wsRightsContext(task, summaries))).toBe(true);
    expect(unmapped.execute).toBe(false);
    expect(wsRowDestructiveAction(task, summaries, { canExecute: unmapped.execute, lead: true })).toBeNull();
    const mapped = taskRights(task, 'owner', '17', wsRightsContext(task, summaries));
    expect(mapped.execute).toBe(true);
    expect(wsRowDestructiveAction(task, summaries, { canExecute: mapped.execute, lead: true })).toBe('unlink');
  });

  it('звичайна задача й «Видалено у WS» — як раніше: «Видалити» для ліда', () => {
    const plain = { ...wsTask(), integration: null };
    expect(wsRowDestructiveAction(plain, summaries, { canExecute: true, lead: true })).toBe('delete');
    expect(wsRowDestructiveAction(plain, summaries, { canExecute: true, lead: false })).toBeNull();
    const removed = { ...wsTask(), integrationArchiveReason: 'removed_at_source' };
    expect(wsRowDestructiveAction(removed, summaries, { canExecute: true, lead: true })).toBe('delete');
  });

  it.each([
    'components/projects/TeamWorkspace.tsx',
    'components/projects/ProjectBacklog.tsx',
    'app/task-group.tsx',
  ])('%s: кожен taskRights(...) отримує WS-контекст, видалення — через wsRowDestructiveAction', rel => {
    const code = src(rel);
    const calls = code.match(/taskRights\([^;]*?\)\.execute/g) ?? [];
    expect(calls.length).toBeGreaterThan(0);
    for (const call of calls) expect(call).toMatch(/wsCtx|wsRightsContext/);
    expect(code).toMatch(/wsReadOnlyFor\(/);
    if (rel !== 'app/task-group.tsx') {
      expect(code).toMatch(/wsRowDestructiveAction\(/);
      expect(code).toMatch(/confirmUnlinkWsTask\(/);
    }
  });

  it('хост картки (useProjectTaskHost) не видаляє WS-задачу дзеркала і пише через guardWsTasks', () => {
    const code = src('components/projects/ProjectTaskCard.tsx');
    const host = code.slice(code.indexOf('export function useProjectTaskHost'));
    expect(host).toMatch(/if \(isWsDeleteBlocked\(task, integrations\)\) \{[\s\S]*?wsDeleteBlocked[\s\S]*?return;/);
    expect(host).toMatch(/guardWsTasks\(fresh, fresh\.map/);
  });

  it('свайп «Завдань» проєкту на WS-задачі — «Відвʼязати»', () => {
    expect(src('app/project/[id]/tasks.tsx')).toMatch(/key: 'unlink', label: tr\.integrationsHub\.wsUnlink/);
  });
});

describe('2. defaultView=timeline', () => {
  it('веде на таймлайн, kanban — на дошку, list/вид із маршруту — без перевизначення', () => {
    expect(wsProjectViewOverride(summary({ display: { defaultView: 'timeline' } }), false)).toBe('timeline');
    expect(wsProjectViewOverride(summary({ display: { defaultView: 'kanban' } }), false)).toBe('board');
    expect(wsProjectViewOverride(summary({ display: { defaultView: 'list' } }), false)).toBeNull();
    expect(wsProjectViewOverride(summary({ display: { defaultView: 'timeline' } }), true)).toBeNull();
    expect(wsProjectViewOverride(null, false)).toBeNull();
  });

  it('«Таймлайн» у перемикачі — лише в дзеркалі з defaultView=timeline', () => {
    expect(wsTimelineOffered(summary({ display: { defaultView: 'timeline' } }))).toBe(true);
    expect(wsTimelineOffered(summary({ display: { defaultView: 'list' } }))).toBe(false);
    expect(wsTimelineOffered(summary({ display: { defaultView: 'timeline' }, state: 'disconnected' }))).toBe(false);
    expect(wsTimelineOffered(null)).toBe(false);
  });

  it('гілка view === "timeline" досяжна: вид бере перевизначення, запис дат — з правами WS і guardWsTasks', () => {
    const code = src('app/project/[id]/tasks.tsx');
    expect(code).toMatch(/const view = \(wsViewOverride \?\? /);
    expect(code).toMatch(/setWsViewOverride\(wsProjectViewOverride\(wsSummary, !!viewParam\)\)/);
    expect(code).toMatch(/\{view === 'timeline' && \(/);
    expect(code).toMatch(/key: 'view-timeline'/);
    const save = code.slice(code.indexOf('const saveDates = useCallback'), code.indexOf('/** Одна точка запису для картки'));
    expect((save.match(/guardWsTasks\(fresh, fresh\.map/g) ?? []).length).toBe(2);
    expect(save).toMatch(/wsRightsCtx\(target\)\)\.plan/);
    expect(save).toMatch(/edge === 'start' && isWsMirrorTask\(task, integrations\)/);
  });
});

describe('4. WsTaskBadge — токени теми', () => {
  const colors = { text: '#111', sub: '#666' };
  const styleOf = (node: any) => Object.assign({}, ...[node.props.style].flat(3).filter(Boolean));
  async function badgeTint(scheme: 'light' | 'dark') {
    mockScheme = scheme;
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { WsTaskBadge } = require('../components/tasks/WsTaskBadge');
    let tree: any;
    await act(async () => { tree = create(<WsTaskBadge task={{ id: 't1', projectId: 'p1', integration: { provider: 'worksection', state: 'conflict', errorCode: '' } }} colors={colors} />); });
    const label = tree.root.findAll((n: any) => n.type === 'Text' && n.props.children === h.wsBadge)[0];
    const plain = await (async () => {
      let t2: any;
      await act(async () => { t2 = create(<WsTaskBadge task={{ id: 't2', projectId: 'p1', integration: { provider: 'worksection', state: 'synced', errorCode: 'provider_unavailable' } }} colors={colors} />); });
      return t2;
    })();
    const dot = plain.root.findByProps({ testID: 'ws-badge-error' });
    const ws = plain.root.findAll((n: any) => n.type === 'Text' && n.props.children === h.wsBadge)[0];
    return { conflict: styleOf(label).color, dot: styleOf(dot).backgroundColor, ws: styleOf(ws).color };
  }

  it('світла й темна теми беруть status.danger / status.info своєї схеми', async () => {
    expect(await badgeTint('light')).toEqual({ conflict: theme.light.status.danger, dot: theme.light.status.danger, ws: theme.light.status.info });
    expect(await badgeTint('dark')).toEqual({ conflict: theme.dark.status.danger, dot: theme.dark.status.danger, ws: theme.dark.status.info });
    expect(theme.dark.status.info).not.toBe(theme.light.status.info);
  });

  it('у файлі бейджа немає захардкоджених кольорів', () => {
    expect(src('components/tasks/WsTaskBadge.tsx')).not.toMatch(/#[0-9A-Fa-f]{3,8}\b|rgba?\(/);
  });
});

describe('5. інші шляхи створення в дзеркальний проєкт', () => {
  it('wsCreateHint: типово у WS, вибір/незіставлений — лише у Flowi, не дзеркало — нічого', () => {
    expect(wsCreateHint('p1', summaries, '17')).toBe('ws');
    expect(wsCreateHint('p1', summaries, '17', true)).toBe('local');
    expect(wsCreateHint('p1', summaries, '99')).toBe('local');
    expect(wsCreateHint('p2', summaries, '17')).toBeNull();
    expect(wsCreateHint(null, summaries, '17')).toBeNull();
  });

  it('перенесення: незіставленому — localOnly примусово, зіставленому — без ключа; старий ключ не переїжджає', () => {
    const personal = { id: 'x', title: 'Особиста', localOnly: true };
    expect(withWsCreateFields(personal, 'p1', summaries, '99')).toEqual({ id: 'x', title: 'Особиста', localOnly: true });
    expect(withWsCreateFields(personal, 'p1', summaries, '17')).toEqual({ id: 'x', title: 'Особиста' });
    expect(withWsCreateFields(personal, 'p2', summaries, '17')).toBe(personal);
    expect(localOnlyCreateFields('p1', summaries, '99', false)).toEqual({ localOnly: true });
  });

  it('кожен шлях застосовує ті самі правила', () => {
    expect(src('components/notes/NoteConvertSheet.tsx')).toMatch(/\.\.\.localOnlyCreateFields\(chosen, integrations, userId \?\? me, localOnly\)/);
    expect(src('components/notes/NoteConvertSheet.tsx')).toMatch(/<WsLocalOnlySwitch/);
    expect(src('components/notes/noteActions.ts')).toMatch(/input\.localOnly \? \{ localOnly: true as const \}/);
    expect(src('components/notes/NoteEditor.tsx')).toMatch(/localOnlyCreateFields\(draftTask\.projectId, wsIntegrations, userId, false\)/);
    expect(src('components/projects/ProjectDiscussions.tsx')).toMatch(/localOnlyCreateFields\(projectId, wsIntegrations/);
    expect(src('components/projects/ProjectBacklog.tsx')).toMatch(/wsLocalOnlyFields\(id, localOnlyChoice\)/);
    expect(src('components/projects/ProjectTaskCard.tsx')).toMatch(/withWsCreateFields\(next, targetId, integrations/);
    expect(src('app/(tabs)/index.tsx')).toMatch(/withWsCreateFields\(next, next\.projectId, integrations/);
  });

  it('спринт (швидке додавання) і перенесення з картки проєкту — ті самі правила, підказка в тості', () => {
    expect(src('app/project/[id]/sprints.tsx')).toMatch(/localOnlyCreateFields\(sprint\.projectId, wsIntegrations, me, false\)/);
    const card = src('components/projects/ProjectTaskCard.tsx');
    expect(card).toMatch(/onMoved\?\.\(targetName, hint \?/);
    expect(card.slice(card.indexOf('const moveToProject'), card.indexOf('// ─── «Стежити»'))).not.toMatch(/Alert\.alert/);
  });

  it('наступна копія повторюваної WS-задачі — нова задача Flowi без звʼязку з WS; інші провайдери без змін', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { nextOccurrenceTask } = require('../utils/taskToggle');
    const base = { id: 'r1', title: 'Щотижня', status: 'active', subtasks: [], deadline: '2026-11-30T10:00:00.000Z', recurrence: { freq: 'weekly', interval: 1 }, projectId: 'p1' };
    const ws = nextOccurrenceTask({ ...base, integration: { provider: 'worksection', linkId: 'l1', state: 'synced' }, externalPriority: 7, externalAssigneeLabel: 'Ivan', integrationUnlinked: null }, [], []);
    expect(ws).not.toBeNull();
    expect(ws.integration).toBeUndefined();
    expect(Object.keys(ws).filter(k => k.startsWith('external') || k.startsWith('integration'))).toEqual([]);
    expect(ws.title).toBe('Щотижня');
    const trello = nextOccurrenceTask({ ...base, integration: { provider: 'trello', state: 'synced' } }, [], []);
    expect(trello.integration).toEqual({ provider: 'trello', state: 'synced' });
  });

  it('WsLocalOnlySwitch: примусовий стан — увімкнений і заблокований', async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { WsLocalOnlySwitch } = require('../components/tasks/WsLocalOnlySwitch');
    let tree: any;
    await act(async () => { tree = create(<WsLocalOnlySwitch forced value={false} onChange={jest.fn()} colors={{ text: '#111', sub: '#666' }} label={h.wsLocalOnly} hint={h.wsCreateLocalForced} />); });
    const sw = tree.root.findByProps({ accessibilityLabel: h.wsLocalOnly, accessibilityHint: h.wsCreateLocalForced });
    expect(sw.props.value).toBe(true);
    expect(sw.props.disabled).toBe(true);
  });

  it('нові підказки є в uk і en', () => {
    for (const key of ['wsCreateToWs', 'wsCreateLocalForced', 'wsMoveToWs', 'wsDeleteBlocked', 'wsStartLocked'] as const) {
      expect(allTranslations.uk.integrationsHub[key]).toBeTruthy();
      expect(allTranslations.en.integrationsHub[key]).toBeTruthy();
    }
  });
});
