/**
 * worksection-2way §M3 (мобільний): хаб «Інтеграції» — три картки, дві колонки
 * на розгорнутому планшеті (isExpanded), одна на телефоні; плюс ключові
 * сценарії картки Worksection (форма ключа з `flow:"ws_mirror"`, майстер
 * увімкнення з попереднім переглядом) і IMtechHub (недоступно учаснику).
 *
 * MasonryColumns до onLayout тримає колонки з opacity 0 — тест перевіряє
 * структуру колонок, а не видимість.
 */
import React from 'react';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { create, act } = require('react-test-renderer') as any;

import { apiFetch, ApiError } from '../store/api';
import { IntegrationsHub, hubColumnCount } from '../components/integrations/IntegrationsHub';
import { allTranslations } from '../store/translations';
import { isWsMirrorConnection } from '../utils/wsTask';

jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(async () => null), setItem: jest.fn(async () => {}), removeItem: jest.fn(async () => {}), multiGet: jest.fn(async () => []), getAllKeys: jest.fn(async () => []) } }));
jest.mock('../store/api', () => { class ApiError extends Error { status: number; code: string; constructor(status: number, code: string, message: string) { super(message); this.name = 'ApiError'; this.status = status; this.code = code; } } return { apiFetch: jest.fn(), ApiError }; });
const mockPush = jest.fn();
jest.mock('expo-router', () => ({ router: { push: (...a: unknown[]) => mockPush(...a), replace: jest.fn(), back: jest.fn(), canGoBack: () => false }, usePathname: () => '/integrations', useFocusEffect: (fn: () => void) => require('react').useEffect(fn, [fn]) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 24, bottom: 0, left: 0, right: 0 }) }));
const mockResponsive = { isExpanded: false, isWide: false, isCompact: true, isMedium: false, width: 390, height: 800, sizeClass: 'compact', landscape: false };
jest.mock('../hooks/use-responsive', () => ({ useResponsive: () => mockResponsive, useScreenWidth: () => mockResponsive.width }));
const mockSummaries: unknown[] = [];
jest.mock('../hooks/use-project-integrations', () => ({ useProjectIntegrations: () => ({}) }));
jest.mock('../store/project-sync', () => ({
  getWorkspaceProjects: jest.fn(async () => mockSummaries),
  fetchWorkspaceProjects: jest.fn(async () => mockSummaries),
}));

const uk = allTranslations.uk.integrationsHub;
const api = apiFetch as jest.Mock;

async function render(el: React.ReactElement) { let tree: any; await act(async () => { tree = create(el); }); return tree; }
function textOf(tree: any) { return JSON.stringify(tree.toJSON()); }
async function press(tree: any, label: string) {
  const node = tree.root.findAll((n: any) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.props.accessibilityLabel === label)[0];
  if (!node) throw new Error(`no button ${label}`);
  await act(async () => { node.props.onPress(); });
}

const mirrorConn = { id: 'acc1', label: 'Acme', provider: 'worksection', state: 'active', error_code: '', last_success: null, sources: [], people_summary: { mapped: 2, unmatched: 1 } };

function routeApi(handlers: Record<string, (opts?: any) => unknown>) {
  api.mockImplementation(async (path: string, opts?: any) => {
    for (const [prefix, fn] of Object.entries(handlers)) if (prefix.startsWith('=') ? path === prefix.slice(1) : path.startsWith(prefix)) return fn(opts);
    if (path.startsWith('/integrations/imtechhub/settings/')) throw new ApiError(403, 'forbidden', 'x');
    if (path.startsWith('/integrations/google/')) return { configured: false, connected: false, connection: null };
    return {};
  });
}

beforeEach(() => { api.mockReset(); mockPush.mockReset(); mockResponsive.isExpanded = false; mockSummaries.length = 0; });

it('hubColumnCount: 2 on expanded tablet, 1 otherwise', () => {
  expect(hubColumnCount(true)).toBe(2);
  expect(hubColumnCount(false)).toBe(1);
});

it.each([[true, 2], [false, 1]])('isExpanded=%s renders the three cards in %s column(s)', async (expanded, columns) => {
  mockResponsive.isExpanded = expanded as boolean;
  routeApi({ '/integrations/?flow=ws_mirror': () => ({ connections: [], can_manage: true }) });
  const tree = await render(<IntegrationsHub />);
  for (const id of ['ws-card', 'gcal-card', 'ih-card']) expect(tree.root.findAll((n: any) => n.props.testID === id && typeof n.type === 'string' || n.props.testID === id).length).toBeGreaterThan(0);
  const masonry = tree.root.findAll((n: any) => n.type && n.type.name === 'MasonryColumns')[0];
  expect(masonry.props.columnCount).toBe(columns);
  expect(masonry.props.items.map((i: { key: string }) => i.key)).toEqual(['worksection', 'google', 'imtechhub']);
  expect(textOf(tree)).toContain(uk.otherServices);
  await act(async () => tree.unmount());
});

it('key form posts a ws_mirror account and clears the key', async () => {
  const posted: any[] = [];
  routeApi({
    '/integrations/?flow=ws_mirror': () => ({ connections: posted.length ? [mirrorConn] : [], can_manage: true }),
    '/integrations/acc1/worksection/projects/': () => ({ projects: [] }),
    '/integrations/acc1/history/': () => ({ runs: [], conflicts: [] }),
    '/integrations/acc1/outbox/': () => ({ items: [] }),
    '=/integrations/': (opts) => { posted.push(opts); return { ...mirrorConn, people: [] }; },
  });
  const tree = await render(<IntegrationsHub />);
  await act(async () => {
    tree.root.findByProps({ accessibilityLabel: uk.wsKeyHost }).props.onChangeText('acme.worksection.com');
    tree.root.findByProps({ accessibilityLabel: uk.wsKeyKey }).props.onChangeText('secret-key');
  });
  expect(tree.root.findByProps({ accessibilityLabel: uk.wsKeyKey }).props.secureTextEntry).toBe(true);
  await press(tree, uk.wsConnect);
  expect(posted[0]).toEqual({ method: 'POST', body: { provider: 'worksection', flow: 'ws_mirror', label: 'Worksection', credentials: { host: 'acme.worksection.com', key: 'secret-key' } } });
  expect(tree.root.findAllByProps({ accessibilityLabel: uk.wsKeyKey })).toHaveLength(0);
  await act(async () => tree.unmount());
});

it('enable wizard: existing project → preview with kept local tasks → confirm', async () => {
  mockSummaries.push({ id: 'p-own', name: 'Сайт', role: 'owner', archived_at: null, integration: null });
  const calls: [string, any][] = [];
  routeApi({
    '/integrations/?flow=ws_mirror': () => ({ connections: [mirrorConn], can_manage: true }),
    '/integrations/acc1/worksection/projects/123/preview/': (o) => { calls.push(['preview', o]); return { token: 'tok', count: 40, items: [{ id: '1', title: 'Задача 1' }], truncated: false, project: { mode: 'existing', id: 'p-own', name: 'Сайт', localTasksKept: 12 }, people: { unmatched: [{ wsUserId: '9', name: 'Ольга' }] } }; },
    '/integrations/acc1/worksection/projects/123/confirm/': (o) => { calls.push(['confirm', o]); return { sourceId: 's1', projectId: 'p-own', counts: { created: 40 }, webhook: { state: 'unavailable' } }; },
    '/integrations/acc1/worksection/projects/': () => ({ projects: [{ wsProjectId: '123', name: 'Сайт WS', sourceId: null, enabled: false, flowiProject: null, errorCode: '' }] }),
    '/integrations/acc1/history/': () => ({ runs: [], conflicts: [] }),
    '/integrations/acc1/outbox/': () => ({ items: [] }),
  });
  const tree = await render(<IntegrationsHub />);
  await press(tree, uk.wsEnable);
  await press(tree, uk.wsTargetExisting);
  await press(tree, 'Сайт');
  await press(tree, uk.wsPreview);
  expect(calls[0]).toEqual(['preview', { method: 'POST', body: { target: 'existing', projectId: 'p-own' } }]);
  const shown = textOf(tree);
  expect(shown).toContain('12 локальних задач лишаються лише у Flowi');
  expect(shown).toContain('Ольга');
  await press(tree, uk.wsConfirm);
  expect(calls[1]).toEqual(['confirm', { method: 'POST', body: { token: 'tok' } }]);
  expect(textOf(tree)).toContain(uk.wsWebhookUnavailable);
  await act(async () => tree.unmount());
});

it('legacy connections (no people_summary) are never treated as mirror accounts', () => {
  expect(isWsMirrorConnection({ provider: 'worksection' })).toBe(false);
  expect(isWsMirrorConnection(mirrorConn)).toBe(true);
});

it('IMtechHub card explains access for non-members (403)', async () => {
  routeApi({ '/integrations/?flow=ws_mirror': () => ({ connections: [], can_manage: true }) });
  const tree = await render(<IntegrationsHub />);
  expect(textOf(tree)).toContain(uk.ihUnavailable);
  await act(async () => tree.unmount());
});

it('re-enabling a disabled binding is fixed to the same Flowi project (ws_binding_project_fixed)', async () => {
  const calls: [string, any][] = [];
  routeApi({
    '/integrations/?flow=ws_mirror': () => ({ connections: [mirrorConn], can_manage: true }),
    '/integrations/acc1/worksection/projects/123/preview/': (o) => { calls.push(['preview', o]); return { token: 't', count: 0, items: [], truncated: false, project: { mode: 'existing', id: 'p-old', name: 'Старий', localTasksKept: 0 } }; },
    '/integrations/acc1/worksection/projects/': () => ({ projects: [{ wsProjectId: '123', name: 'Сайт WS', sourceId: 's1', enabled: false, flowiProject: { id: 'p-old', name: 'Старий' }, errorCode: '' }] }),
    '/integrations/acc1/history/': () => ({ runs: [], conflicts: [] }),
    '/integrations/acc1/outbox/': () => ({ items: [] }),
  });
  const tree = await render(<IntegrationsHub />);
  await press(tree, uk.wsEnable);
  // ні «Новий проєкт», ні вибору іншого проєкту — лише пояснення.
  expect(tree.root.findAll((n: any) => n.props.accessibilityLabel === uk.wsTargetNew)).toHaveLength(0);
  expect(textOf(tree)).toContain('Старий');
  await press(tree, uk.wsPreview);
  expect(calls[0]).toEqual(['preview', { method: 'POST', body: { target: 'existing', projectId: 'p-old' } }]);
  await act(async () => tree.unmount());
});

it('a failing WS project list shows the error, not «no projects»', async () => {
  routeApi({
    '/integrations/?flow=ws_mirror': () => ({ connections: [mirrorConn], can_manage: true }),
    '/integrations/acc1/worksection/projects/': () => { throw new ApiError(503, 'rate_limited', 'x'); },
    '/integrations/acc1/history/': () => ({ runs: [], conflicts: [] }),
    '/integrations/acc1/outbox/': () => ({ items: [] }),
  });
  const tree = await render(<IntegrationsHub />);
  const shown = textOf(tree);
  expect(shown).toContain(allTranslations.uk.integrationErrors.rate_limited);
  expect(shown).not.toContain(uk.wsNoProjects);
  await act(async () => tree.unmount());
});

it('a member of someone else\'s mirror sees no key form until «connect your own account»', async () => {
  mockSummaries.push({ id: 'p-m', name: 'Чужий', role: 'member', archived_at: null, integration: { provider: 'worksection', connectionId: 'other', sourceId: 's9', label: 'Acme · Сайт', state: 'active', wsEditors: [] } });
  routeApi({ '/integrations/?flow=ws_mirror': () => ({ connections: [], can_manage: true }) });
  const tree = await render(<IntegrationsHub />);
  expect(tree.root.findAll((n: any) => n.props.accessibilityLabel === uk.wsKeyKey)).toHaveLength(0);
  expect(textOf(tree)).toContain(uk.wsReadOnlyCard);
  await press(tree, uk.wsConnectOwn);
  expect(tree.root.findAll((n: any) => n.props.accessibilityLabel === uk.wsKeyKey).length).toBeGreaterThan(0);
  await act(async () => tree.unmount());
});
