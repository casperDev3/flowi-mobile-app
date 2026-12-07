/**
 * worksection-2way §B4/§C3/§C4/§J4/§14 (мобільний): WS-задача в картці —
 * чекліст лише для читання з «Відкрити в WS», рядок додавання стає
 * коментарем-чеклістом, «Додати підзадачу у WS»; бейдж WS з помилкою;
 * коментарі WS-задачі лише додаються.
 */
import React from 'react';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { create, act } = require('react-test-renderer') as any;

import { TaskSubtasks } from '../components/tasks/TaskSubtasks';
import { WsTaskBadge } from '../components/tasks/WsTaskBadge';
import { allTranslations } from '../store/translations';
import { buildTodoComment, canDeleteComment, canEditComment, type Comment } from '../utils/comments';

jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(async () => null), setItem: jest.fn(async () => {}), removeItem: jest.fn(async () => {}), multiGet: jest.fn(async () => []), getAllKeys: jest.fn(async () => []) } }));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: () => null }));
jest.mock('@/store/auth', () => ({ useAuth: () => ({ user: { id: '17' } }) }));
jest.mock('@/hooks/use-project-integrations', () => ({ useProjectIntegrations: () => ({}) }));
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('@/store/api', () => ({ apiFetch: jest.fn(), ApiError: class extends Error {} }));

const tr = allTranslations.uk;
const h = tr.integrationsHub;
const colors = { text: '#111', sub: '#666', border: '#eee', dim: '#f5f5f5', accent: '#4F7CF7' };

async function render(el: React.ReactElement) { let tree: any; await act(async () => { tree = create(el); }); return tree; }
const json = (tree: any) => JSON.stringify(tree.toJSON());

function subtasks(extra: Partial<React.ComponentProps<typeof TaskSubtasks>> = {}) {
  const props: React.ComponentProps<typeof TaskSubtasks> = {
    task: { id: 't1', status: 'active', subtasks: [{ id: 's1', title: 'Старий пункт', done: false }] },
    progressPercent: 0, editingId: null, editingText: '', onChangeEditingText: jest.fn(), onSaveEdit: jest.fn(),
    onToggle: jest.fn(), onCopy: jest.fn(), onShowActions: jest.fn(), newText: 'Купити домен', onChangeNewText: jest.fn(),
    onAdd: jest.fn(), onFocusInput: jest.fn(), colors, isDark: false, tr, ...extra,
  };
  return props;
}

describe('TaskSubtasks — WS mode', () => {
  it('shows the WS checklist read-only with lock hint and «Відкрити в WS»', async () => {
    const onAddSubtaskWs = jest.fn();
    const props = subtasks({ ws: { url: 'https://acme.worksection.com/project/1/2/', checklist: [{ id: 'w1', title: 'Пункт з WS', done: true }], canAdd: true, onAddSubtaskWs } });
    const tree = await render(<TaskSubtasks {...props} />);
    const out = json(tree);
    expect(out).toContain('Пункт з WS');
    expect(out).not.toContain('Старий пункт');
    expect(out).toContain(h.wsLockedHint);
    expect(out).toContain(h.wsOpenInWs);
    expect(out).toContain(h.wsChecklistAsComment);
    // рядок не перемикається і не має меню дій
    const row = tree.root.findAll((n: any) => n.props.accessibilityRole === 'checkbox' && n.props.accessibilityLabel === 'Пункт з WS')[0];
    expect(row.props.onPress).toBeUndefined();
    expect(tree.root.findAll((n: any) => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.startsWith(tr.a11ySubtaskActions))).toHaveLength(0);
    const addWs = tree.root.findAll((n: any) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((c: any) => c.props.children === h.wsAddSubtaskWs).length)[0];
    await act(async () => { addWs.props.onPress(); });
    expect(onAddSubtaskWs).toHaveBeenCalled();
    expect(tree.root.findByProps({ accessibilityLabel: h.wsChecklistPlaceholder, placeholder: h.wsChecklistPlaceholder })).toBeTruthy();
  });

  it('unmapped user cannot add anything', async () => {
    const tree = await render(<TaskSubtasks {...subtasks({ ws: { url: null, canAdd: false } })} />);
    expect(tree.root.findAll((n: any) => n.props.placeholder === h.wsChecklistPlaceholder)).toHaveLength(0);
    expect(json(tree)).not.toContain(h.wsAddSubtaskWs);
  });

  it('without ws the block is unchanged', async () => {
    const tree = await render(<TaskSubtasks {...subtasks()} />);
    const out = json(tree);
    expect(out).toContain('Старий пункт');
    expect(out).not.toContain(h.wsLockedHint);
  });
});

describe('WsTaskBadge', () => {
  it('renders pending/conflict/removed labels and an error dot', async () => {
    const base = { id: 't1', projectId: 'p1' };
    let tree = await render(<WsTaskBadge task={{ ...base, integration: { provider: 'worksection', state: 'pending_create', pending: true } }} colors={colors} />);
    expect(json(tree)).toContain(h.wsSending);
    tree = await render(<WsTaskBadge task={{ ...base, integration: { provider: 'worksection', state: 'conflict' } }} colors={colors} />);
    expect(json(tree)).toContain(h.wsConflict);
    tree = await render(<WsTaskBadge task={{ ...base, integrationArchiveReason: 'removed_at_source' }} colors={colors} />);
    expect(json(tree)).toContain(h.wsDeletedBadge);
    tree = await render(<WsTaskBadge task={{ ...base, integration: { provider: 'worksection', state: 'synced', errorCode: 'ws_payload_too_large' } }} colors={colors} />);
    expect(tree.root.findAllByProps({ testID: 'ws-badge-error' }).length).toBeGreaterThan(0);
    tree = await render(<WsTaskBadge task={{ ...base }} colors={colors} />);
    expect(tree.toJSON()).toBeNull();
  });

  it('shows «Лише в Flowi» for localOnly tasks in a mirrored project', async () => {
    const summary = { provider: 'worksection', connectionId: 'c', sourceId: 's', label: 'Acme', state: 'active' };
    const tree = await render(<WsTaskBadge task={{ id: 't', projectId: 'p1', localOnly: true }} summary={summary} colors={colors} />);
    expect(json(tree)).toContain(h.wsLocalOnly);
  });
});

describe('comments on WS tasks (§14, C3)', () => {
  const comment: Comment = { id: 'c1', projectId: 'p1', targetType: 'task', targetId: 't1', authorId: '17', body: 'x', mentions: [], createdAt: '', updatedAt: '' };
  it('append-only hides edit and delete even for the author and owner', () => {
    expect(canEditComment(comment, '17')).toBe(true);
    expect(canEditComment(comment, '17', true)).toBe(false);
    expect(canDeleteComment(comment, '17', true)).toBe(true);
    expect(canDeleteComment(comment, '17', true, true)).toBe(false);
  });
  it('builds a todo comment with empty body, trimmed and capped', () => {
    const c = buildTodoComment({ projectId: 'p1', targetId: 't1', authorId: '17', items: ['  Купити домен ', '', 'x'.repeat(600)], now: '2026-11-29T10:00:00.000Z' })!;
    expect(c.body).toBe('');
    expect(c.targetType).toBe('task');
    expect(c.todo).toEqual(['Купити домен', 'x'.repeat(500)]);
    expect(buildTodoComment({ projectId: 'p1', targetId: 't1', authorId: '17', items: ['  '], now: '' })).toBeNull();
  });
});

it('every J3 error code has uk and en text (§J5)', () => {
  const codes = ['ws_user_not_mapped', 'ws_owner_not_mapped', 'ws_assignee_not_mapped', 'ws_person_taken', 'ws_project_already_bound', 'ws_parent_not_linked', 'ws_local_only_immutable', 'ws_comment_add_only', 'ws_create_ambiguous', 'ws_payload_too_large', 'ws_webhook_unavailable', 'ws_webhook_failed', 'rate_limited', 'imtechhub_rotation_pending', 'imtechhub_project_forbidden'];
  for (const lang of ['uk', 'en'] as const) {
    const m = allTranslations[lang].integrationErrors as Record<string, string>;
    for (const code of codes) expect(m[code]).toBeTruthy();
  }
});

it('integrationsHub i18n: uk and en have the same non-empty keys', () => {
  const uk = allTranslations.uk.integrationsHub as Record<string, string>;
  const en = allTranslations.en.integrationsHub as Record<string, string>;
  expect(Object.keys(uk).sort()).toEqual(Object.keys(en).sort());
  for (const k of Object.keys(uk)) { expect(uk[k]).toBeTruthy(); expect(en[k]).toBeTruthy(); }
  for (const k of ['title', 'cardWorksection', 'cardGoogle', 'cardImtechhub', 'otherServices', 'wsKeyHost', 'wsKeyKey', 'wsConnect', 'wsEnable', 'wsDisable', 'wsConfirm', 'wsPeople', 'wsDisplay', 'wsCardFields', 'wsRetry', 'wsBadge', 'wsOpenInWs', 'wsLockedHint', 'wsTimeLocalHint', 'wsPriorityRaw', 'wsReadOnlyUnmapped', 'wsLocalOnly', 'wsSending', 'wsAddSubtaskWs', 'wsComplete', 'wsUnlink', 'wsDeletedBadge', 'wsBulkSkipped', 'wsConflict', 'ihRotate', 'ihFromEnv', 'ihOldLinks', 'gcalSetupGuide']) {
    expect(uk[k]).toBeTruthy();
  }
});
