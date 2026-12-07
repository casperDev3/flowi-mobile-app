/**
 * worksection-2way: спільний контракт клієнтів (§14) — LEVEL_TO_WS /
 * wsToLevel, isWsTask, wsCanEdit — плюс мобільні правила «лише в Flowi»,
 * масового видалення й read-only полів. Кейси як у веб `lib/ws-task.test.mjs`.
 */
import type { ProjectIntegrationSummary } from '../utils/integrationDisplay';
import {
  isWsDeleteBlocked, isWsMirrorTask, isWsTask, LEVEL_TO_WS, levelToWs, localOnlyCreateFields, localOnlyToggleState,
  guardWsTasks, splitWsDeletable, wsAssignableMembers, wsBadgeState, wsCanEdit, wsKeepReadOnly, wsRawPriority, wsReadOnlyViolations,
  wsTaskUrl, wsToLevel, wsGuardOutgoingTask, wsTaskEditable,
} from '../utils/wsTask';
import { taskRights, wsReadOnlyFor } from '../utils/teamwork';

const summary = (over: Partial<ProjectIntegrationSummary> = {}): ProjectIntegrationSummary => ({
  provider: 'worksection', connectionId: 'c1', sourceId: 's1', label: 'Acme', state: 'active', wsEditors: ['17', '23'], ...over,
});
const summaries = { 'p-1': summary() };
const ws = (over: Record<string, unknown> = {}) => ({ id: 't1', projectId: 'p-1', integration: { provider: 'worksection', linkId: 'l1', state: 'synced', url: 'https://acme.worksection.com/project/1/2/' }, ...over });

describe('priority tables (B2)', () => {
  it('maps Flowi levels to WS', () => {
    expect(LEVEL_TO_WS).toEqual({ 0: 10, 1: 8, 2: 6, 3: 5, 4: 3, 5: 1 });
    expect(levelToWs(null)).toBe(0);
    expect(levelToWs(undefined)).toBe(0);
  });
  it('maps WS 0..10 to Flowi levels', () => {
    const expected: Record<number, number | null> = { 10: 0, 9: 0, 8: 1, 7: 1, 6: 2, 5: 3, 4: 3, 3: 4, 2: 4, 1: 5, 0: null };
    for (const [raw, level] of Object.entries(expected)) expect(wsToLevel(Number(raw))).toBe(level);
    expect(wsToLevel(null)).toBeNull();
  });
  it('round-trips every level', () => {
    for (const level of [0, 1, 2, 3, 4, 5] as const) expect(wsToLevel(levelToWs(level))).toBe(level);
  });
});

describe('isWsTask / isWsMirrorTask', () => {
  it('provider-only vs mirror', () => {
    expect(isWsTask(ws())).toBe(true);
    expect(isWsTask({ integration: { provider: 'trello' } })).toBe(false);
    expect(isWsTask(null)).toBe(false);
    expect(isWsMirrorTask(ws(), summaries)).toBe(true);
    // legacy: WS-задача в проєкті без дзеркальної привʼязки
    expect(isWsMirrorTask(ws({ projectId: 'p-legacy' }), summaries)).toBe(false);
  });
});

describe('wsCanEdit (D3)', () => {
  it('only mapped users edit mirror tasks', () => {
    expect(wsCanEdit(summary(), '17')).toBe(true);
    expect(wsCanEdit(summary(), '99')).toBe(false);
    expect(wsCanEdit(summary(), null)).toBe(false);
  });
  it('no mirror or disconnected — no restriction', () => {
    expect(wsCanEdit(null, '99')).toBe(true);
    expect(wsCanEdit(summary({ state: 'disconnected' }), '99')).toBe(true);
  });
  it('taskRights disables editing for unmapped users', () => {
    const task = { id: 't1', title: 'X', status: 'active', assigneeId: '99', createdBy: '99', integration: { provider: 'worksection' } };
    expect(wsReadOnlyFor(task, '99', { wsEditors: ['17'] })).toBe(true);
    const rights = taskRights(task, 'owner', '99', { wsEditors: ['17'] });
    expect([rights.execute, rights.plan, rights.take, rights.submit]).toEqual([false, false, false, false]);
    // без контексту — як раніше
    expect(taskRights(task, 'owner', '99').execute).toBe(true);
    expect(taskRights(task, 'owner', '17', { wsEditors: ['17'] }).plan).toBe(true);
  });
});

describe('«Лише в Flowi» (C4/D2)', () => {
  it('toggle visible only in a mirrored project, forced on for unmapped users', () => {
    expect(localOnlyToggleState('p-2', summaries, '17')).toEqual({ visible: false, forced: false });
    expect(localOnlyToggleState('p-1', summaries, '17')).toEqual({ visible: true, forced: false });
    expect(localOnlyToggleState('p-1', summaries, '99')).toEqual({ visible: true, forced: true });
  });
  it('writes only `true` or nothing — never false', () => {
    expect(localOnlyCreateFields('p-1', summaries, '17', false)).toEqual({});
    expect(localOnlyCreateFields('p-1', summaries, '17', true)).toEqual({ localOnly: true });
    expect(localOnlyCreateFields('p-1', summaries, '99', false)).toEqual({ localOnly: true });
    expect(localOnlyCreateFields('p-2', summaries, '17', true)).toEqual({});
  });
});

describe('delete → Complete/Unlink (G4)', () => {
  it('blocks delete of mirror tasks only', () => {
    expect(isWsDeleteBlocked(ws(), summaries)).toBe(true);
    expect(isWsDeleteBlocked(ws({ projectId: 'p-legacy' }), summaries)).toBe(false);
    expect(isWsDeleteBlocked({ projectId: 'p-1' }, summaries)).toBe(false);
    expect(isWsDeleteBlocked(ws(), { 'p-1': summary({ state: 'disconnected' }) })).toBe(false);
  });
  it('bulk delete skips WS tasks', () => {
    const { deletable, skipped } = splitWsDeletable([ws({ id: 'a' }), { id: 'b', projectId: 'p-1' }, ws({ id: 'c' })], summaries);
    expect(deletable.map(t => t.id)).toEqual(['b']);
    expect(skipped.map(t => t.id)).toEqual(['a', 'c']);
  });
});

describe('read-only fields (B3.2)', () => {
  it('detects and reverts read-only changes', () => {
    const before = { title: 'A', description: 'd', subtasks: [{ id: '1', title: 'x', done: false }] };
    const after = { title: 'B', description: 'd2', subtasks: [{ id: '1', title: 'x', done: true }] };
    expect(wsReadOnlyViolations(before, after).sort()).toEqual(['description', 'subtasks']);
    expect(wsKeepReadOnly(before, after)).toEqual({ title: 'B', description: 'd', subtasks: before.subtasks });
    expect(wsKeepReadOnly({ title: 'A' } as Record<string, unknown>, { title: 'A', startDate: '2026-01-01' })).toEqual({ title: 'A' });
  });
});

describe('badge, url, raw priority, assignees', () => {
  it('badge state', () => {
    expect(wsBadgeState(ws())).toBe('synced');
    expect(wsBadgeState(ws({ integration: { provider: 'worksection', state: 'pending_create', pending: true } }))).toBe('pending');
    expect(wsBadgeState(ws({ integration: { provider: 'worksection', state: 'conflict' } }))).toBe('conflict');
    expect(wsBadgeState(ws({ integration: { provider: 'worksection', state: 'synced', errorCode: 'ws_payload_too_large' } }))).toBe('error');
    expect(wsBadgeState({ integrationArchiveReason: 'removed_at_source' })).toBe('removed');
    expect(wsBadgeState({ projectId: 'p-1' })).toBeNull();
  });
  it('url only for http(s)', () => {
    expect(wsTaskUrl(ws())).toBe('https://acme.worksection.com/project/1/2/');
    expect(wsTaskUrl(ws({ integration: { provider: 'worksection', url: 'javascript:alert(1)' } }))).toBeNull();
  });
  it('raw priority', () => {
    expect(wsRawPriority({ externalPriority: 7 })).toBe(7);
    expect(wsRawPriority({ externalPriority: null })).toBeNull();
  });
  it('assignee picker offers only mapped members on mirror tasks', () => {
    const members = [{ id: '17' }, { id: '99' }, { id: 23 }];
    expect(wsAssignableMembers(members, summary()).map(m => String(m.id))).toEqual(['17', '23']);
    expect(wsAssignableMembers(members, null)).toHaveLength(3);
  });
});

describe('guardWsTasks', () => {
  it('«Завершити» a mirror task keeps its read-only checklist, other tasks change freely', () => {
    const before = [
      { id: 'w', projectId: 'p-1', integration: { provider: 'worksection' }, status: 'active', subtasks: [{ id: '1', title: 'a', done: false }] },
      { id: 'n', projectId: 'p-1', status: 'active', subtasks: [{ id: '1', title: 'a', done: false }] },
    ];
    const after = before.map(t => ({ ...t, status: 'done', subtasks: t.subtasks.map(x => ({ ...x, done: true })) }));
    const out = guardWsTasks(before, after, summaries);
    expect(out[0].status).toBe('done');
    expect(out[0].subtasks[0].done).toBe(false);
    expect(out[1].subtasks[0].done).toBe(true);
  });
  it('new tasks (create) are untouched, so localOnly/parentTaskId can be set', () => {
    const created = { id: 'new', projectId: 'p-1', integration: { provider: 'worksection' }, localOnly: true };
    expect(guardWsTasks([], [created], summaries)[0]).toBe(created);
  });
});

describe('only a LIVE mirror binding applies mirror rules (server parity)', () => {
  it('archived (removed in WS) and disconnected tasks are ordinary: deletable, editable, not guarded', () => {
    const archived = ws({ integration: { provider: 'worksection', state: 'archived' }, integrationArchived: true, integrationArchiveReason: 'removed_at_source' });
    const disabled = ws({ integration: { provider: 'worksection', state: 'disconnected' } });
    for (const t of [archived, disabled]) {
      expect(isWsMirrorTask(t, summaries)).toBe(false);
      expect(isWsDeleteBlocked(t, summaries)).toBe(false);
      expect(wsTaskEditable(t, summaries, '99')).toBe(true);
    }
    // вимкнена привʼязка (зведення disconnected) — теж звичайна
    expect(isWsMirrorTask(ws(), { 'p-1': summary({ state: 'disconnected' }) })).toBe(false);
    expect(wsTaskEditable(ws(), summaries, '99')).toBe(false);
    // бейдж «Видалено у WS» лишається
    expect(wsBadgeState(archived)).toBe('removed');
  });
});

describe('wsGuardOutgoingTask (last line before project sync)', () => {
  const base = { id: 't1', projectId: 'p-1', title: 'A', status: 'active', description: 'd', externalUrl: 'u', integration: { provider: 'worksection', linkId: 'l1', state: 'synced' }, subtasks: [{ id: '1', title: 'x', done: false }] };
  it('restores read-only fields from the server base, keeps writable edits', () => {
    const local = { ...base, title: 'B', status: 'done', subtasks: [{ id: '1', title: 'x', done: true }], externalUrl: 'changed' };
    const out = wsGuardOutgoingTask('p-1', local, base, summaries);
    expect(out.title).toBe('B');
    expect(out.status).toBe('done');
    expect(out.subtasks).toEqual(base.subtasks);
    expect(out.externalUrl).toBe('u');
  });
  it('no base (create), legacy project, disconnected binding, or no violation — unchanged object', () => {
    const local = { ...base, subtasks: [] };
    expect(wsGuardOutgoingTask('p-1', local, null, summaries)).toBe(local);
    expect(wsGuardOutgoingTask('p-legacy', local, base, summaries)).toBe(local);
    expect(wsGuardOutgoingTask('p-1', local, base, { 'p-1': summary({ state: 'disconnected' }) })).toBe(local);
    const same = { ...base, title: 'Z' };
    expect(wsGuardOutgoingTask('p-1', same, base, summaries)).toBe(same);
  });
});
