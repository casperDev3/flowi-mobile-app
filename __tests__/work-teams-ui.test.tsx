/* eslint-disable @typescript-eslint/no-require-imports -- jest.mock factories must require lazily */
/**
 * __tests__/work-teams-ui.test.tsx — B36 UI (s4-api-contract.md §4):
 *  - «Учасники» проєкту: бейдж джерела, назви робочих команд, «Повернути до
 *    успадкування», перемикач приватності (лише owner);
 *  - «Робочі команди»: список з запрошенням, що чекає (Прийняти/Відхилити);
 *  - деталь команди: admin бачить запрошення, привʼязку й журнал;
 *    не-admin — ні запрошення, ні журналу.
 */
const mockStore = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async (k: string) => mockStore.get(k) ?? null),
  setItem: jest.fn(async (k: string, v: string) => { mockStore.set(k, v); }),
  removeItem: jest.fn(async (k: string) => { mockStore.delete(k); }),
}));

jest.mock('expo-blur', () => ({ BlurView: 'BlurView' }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'LinearGradient' }));
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn() }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: 'SafeAreaView',
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
let mockParams: Record<string, string> = { id: 'p-1' };
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockParams,
  useRouter: () => ({ back: jest.fn(), push: jest.fn(), replace: jest.fn() }),
  useFocusEffect: (cb: any) => { const React = require('react'); React.useEffect(() => cb(), [cb]); },
}));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: () => null }));
jest.mock('@/components/ds', () => ({
  MeshBackground: () => null,
  BentoCard: ({ title, children }: any) => {
    const React = require('react');
    const { Text, View } = require('react-native');
    return React.createElement(View, null, title ? React.createElement(Text, null, title) : null, children);
  },
  Avatar: () => null,
  KpiCounter: () => null,
}));
jest.mock('@/components/ds/OverlayMaterial', () => ({ OverlayMaterial: () => null }));
jest.mock('@/store/i18n', () => ({
  useI18n: () => ({
    tr: require('@/store/translations').allTranslations.uk,
    lang: 'uk',
    setLang: () => {},
  }),
}));
jest.mock('@/store/auth', () => ({ useAuth: () => ({ user: { id: '1', email: 'me@example.test' } }) }));
const mockWorkspaceProjects = jest.fn();
jest.mock('@/store/project-sync', () => ({
  hasPendingProjectOutbox: jest.fn(async () => false),
  syncAllMyProjects: jest.fn(),
  fetchWorkspaceProjects: (...a: unknown[]) => mockWorkspaceProjects(...a),
  getWorkspaceProjects: (...a: unknown[]) => mockWorkspaceProjects(...a),
  setWorkspaceProjects: jest.fn(async () => {}),
}));
jest.mock('@/hooks/use-project', () => ({
  useProject: () => ({ project: { id: 'p-1', name: 'Сайт', color: '#7C3AED', createdAt: '2026-01-01T00:00:00.000Z' }, loading: false }),
}));
let mockRole = 'owner';
jest.mock('@/hooks/use-project-role', () => ({ useProjectRole: () => mockRole }));
jest.mock('@/hooks/use-tab-bar-inset', () => ({ useTabBarInset: () => 0 }));
jest.mock('@/hooks/use-content-width', () => ({ useContentWidth: () => ({}), sheetColumnStyle: () => ({}) }));
jest.mock('@/components/projects/ProjectScreenShell', () => ({
  ProjectScreenShell: ({ children }: any) => children,
  projectShellColors: () => ({ bg1: '#000', bg2: '#111', border: '#222', text: '#fff', sub: '#aaa', dim: '#333', accent: '#7C3AED' }),
}));
jest.mock('@/components/shared/ScreenHeader', () => ({
  ScreenHeader: ({ children, actions }: any) => {
    const React = require('react');
    return React.createElement(React.Fragment, null, actions ?? null, children ?? null);
  },
  HeaderButton: ({ accessibilityLabel }: any) => {
    const React = require('react');
    const { Text } = require('react-native');
    return React.createElement(Text, null, `[btn:${accessibilityLabel}]`);
  },
}));
jest.mock('@/utils/haptics', () => ({ haptic: { light: jest.fn(), success: jest.fn(), error: jest.fn() } }));
jest.mock('@/store/api', () => {
  class OfflineError extends Error {}
  class ApiError extends Error {
    status = 500;
    code = 'server_error';
  }
  return { OfflineError, ApiError, apiFetch: jest.fn() };
});

const mockMembers = jest.fn();
jest.mock('@/store/project-team', () => ({
  fetchProjectMembers: (...a: unknown[]) => mockMembers(...a),
  getCachedMembers: jest.fn(async () => []),
  loadProjectInvites: jest.fn(async () => ({ links: [], pending: [], emailConfigured: true })),
  changeMemberRole: jest.fn(),
  createInviteLink: jest.fn(),
  inviteByEmail: jest.fn(),
  removeProjectMember: jest.fn(),
  revokeProjectInvite: jest.fn(),
  resendProjectInvite: jest.fn(),
  resendThrottleReason: jest.fn(() => null),
  inviteDeliveryNotice: jest.fn(() => null),
  setMembersCacheFor: jest.fn(),
  transferProjectOwnership: jest.fn(),
  inheritProjectMember: jest.fn(),
  setProjectVisibility: jest.fn(),
}));

const mockList = jest.fn();
const mockGet = jest.fn();
const mockAudit = jest.fn();
jest.mock('@/store/work-teams', () => {
  const actual = jest.requireActual('@/store/work-teams');
  return {
    ...actual,
    listWorkTeams: (...a: unknown[]) => mockList(...a),
    getWorkTeam: (...a: unknown[]) => mockGet(...a),
    fetchWorkTeamAudit: (...a: unknown[]) => mockAudit(...a),
  };
});

import React from 'react';

const { create, act } = require('react-test-renderer') as any;
const tr = require('@/store/translations').allTranslations.uk;

import ProjectMembersScreen from '@/app/project/[id]/members';
import WorkTeamsScreen from '@/app/work-teams/index';
import WorkTeamDetailScreen from '@/app/work-teams/[id]';

function texts(tree: any): string {
  const out: string[] = [];
  const walk = (node: any) => {
    if (node == null) return;
    if (typeof node === 'string') { out.push(node); return; }
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (node.children) node.children.forEach(walk);
  };
  walk(tree.toJSON());
  return out.join('\n');
}

async function mount(el: React.ReactElement) {
  let tree: any;
  await act(async () => { tree = create(el); });
  await act(async () => { await Promise.resolve(); });
  await act(async () => { await Promise.resolve(); });
  return tree;
}

const member = (id: number, name: string, extra: Record<string, unknown>) => ({
  user: { id, name, email: `${name}@x.ua` }, role: 'member', joined_at: '2026-01-01', invited_by: null, ...extra,
});

beforeEach(() => {
  mockStore.clear();
  mockRole = 'owner';
  mockParams = { id: 'p-1' };
  mockWorkspaceProjects.mockReset().mockResolvedValue([
    { id: 'p-1', name: 'Сайт', role: 'owner', archived_at: null, isPrivate: false },
    { id: 'p-2', name: 'Лендинг', role: 'owner', archived_at: null, isPrivate: true },
    { id: 'p-3', name: 'Блог', role: 'owner', archived_at: null, isPrivate: false },
  ]);
  mockMembers.mockReset().mockResolvedValue([
    member(1, 'Я', { role: 'owner', source: 'owner' }),
    member(7, 'Олена', { source: 'work_team', workTeams: [{ id: 'wt-1', name: 'Дизайн' }] }),
    member(9, 'Ігор', { role: 'viewer', source: 'direct', workTeams: [{ id: 'wt-1', name: 'Дизайн' }], overridden: true }),
  ]);
  mockList.mockReset();
  mockGet.mockReset();
  mockAudit.mockReset().mockResolvedValue({ results: [], next: null });
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => { (console.warn as jest.Mock).mockRestore?.(); });

describe('Учасники проєкту (§4.4)', () => {
  test('owner: бейджі джерела, команди, «Повернути до успадкування», приватність', async () => {
    const out = texts(await mount(<ProjectMembersScreen />));
    expect(out).toContain(tr.projectMemberSourceWorkTeam);
    expect(out).toContain(tr.projectMemberSourceDirect);
    expect(out).toContain(tr.projectMemberSourceOwner);
    expect(out).toContain('Робочі команди: Дизайн');
    expect(out).toContain(tr.projectMemberOverridden);
    // Лише в Ігоря (overridden) — одна дія.
    expect(out.split(tr.projectMemberInherit).length - 1).toBe(1);
    expect(out).toContain(tr.projectPrivacyTitle);
    expect(out).toContain(tr.projectPrivateOff);
    expect(out).toContain(tr.projectMakePrivate);
  });

  test('member: ні успадкування, ні приватності', async () => {
    mockRole = 'member';
    const out = texts(await mount(<ProjectMembersScreen />));
    expect(out).not.toContain(tr.projectMemberInherit);
    expect(out).not.toContain(tr.projectPrivacyTitle);
  });

  test('старий сервер без полів B36 — нічого нового не малюється', async () => {
    mockWorkspaceProjects.mockResolvedValue([{ id: 'p-1', name: 'Сайт', role: 'owner', archived_at: null }]);
    mockMembers.mockResolvedValue([member(1, 'Я', { role: 'owner' }), member(7, 'Олена', {})]);
    const out = texts(await mount(<ProjectMembersScreen />));
    expect(out).not.toContain(tr.projectMemberSourceDirect);
    expect(out).not.toContain(tr.projectPrivacyTitle);
  });
});

describe('Робочі команди — список', () => {
  test('запрошення, що чекає: Прийняти / Відхилити; активні команди з роллю', async () => {
    mockList.mockResolvedValue([
      { id: 'wt-1', name: 'Дизайн', myRole: 'admin', myStatus: 'active', memberCount: 5, projectCount: 3, archivedAt: null },
      { id: 'wt-2', name: 'QA', myRole: 'member', myStatus: 'pending', memberCount: 2, projectCount: 1, archivedAt: null },
    ]);
    const out = texts(await mount(<WorkTeamsScreen />));
    expect(out).toContain('Дизайн');
    expect(out).toContain('QA');
    expect(out).toContain(tr.workTeamAccept);
    expect(out).toContain(tr.workTeamDecline);
    expect(out).toContain(tr.workTeamRoleAdmin);
    expect(out).toContain('Учасників: 5 · Проєктів: 3');
  });

  test('збій ≠ порожньо: текст помилки, без «команд ще немає»', async () => {
    mockList.mockRejectedValue(new Error('500'));
    const out = texts(await mount(<WorkTeamsScreen />));
    expect(out).toContain(tr.workTeamLoadError);
    expect(out).not.toContain(tr.workTeamsEmptyTitle);
  });
});

describe('Робоча команда — деталь', () => {
  const detail = (myRole: string) => ({
    id: 'wt-1', name: 'Дизайн', myRole, myStatus: 'active', archivedAt: null,
    members: [
      { userId: 1, name: 'Я', email: myRole === 'admin' ? 'me@x.ua' : undefined, role: myRole, status: 'active' },
      { userId: 7, name: 'Олена', role: 'member', status: 'pending' },
    ],
    projects: [{ id: 'p-1', name: 'Сайт', maxRole: 'viewer', myRole: 'owner' }],
  });

  test('admin: запрошення за email, привʼязка, журнал, дії в шапці', async () => {
    mockParams = { id: 'wt-1' };
    mockGet.mockResolvedValue(detail('admin'));
    mockAudit.mockResolvedValue({
      results: [{ id: 912, verb: 'project_linked', actor: { userId: 1, name: 'Я' }, subjectUser: null, project: null, changes: { maxRole: 'viewer' }, createdAt: '2026-12-06T10:00:00Z' }],
      next: null,
    });
    const out = texts(await mount(<WorkTeamDetailScreen />));
    expect(out).toContain(tr.workTeamInviteByEmail);
    expect(out).toContain(tr.workTeamLinkProject);
    expect(out).toContain(tr.workTeamAudit);
    expect(out).toContain(`(${tr.workTeamAuditHiddenProject})`);
    expect(out).toContain(`[btn:${tr.workTeamActions}]`);
    expect(out).toContain(`[btn:${tr.workTeamRename}]`);
    expect(out).toContain(tr.workTeamStatusPending);
    expect(out).toContain('Сайт');
  });

  test('не-admin: без запрошення, привʼязки й журналу; є «Вийти з команди»', async () => {
    mockParams = { id: 'wt-1' };
    mockGet.mockResolvedValue(detail('member'));
    const out = texts(await mount(<WorkTeamDetailScreen />));
    expect(out).not.toContain(tr.workTeamInviteByEmail);
    expect(out).not.toContain(tr.workTeamLinkProject);
    expect(out).not.toContain(tr.workTeamAudit);
    expect(mockAudit).not.toHaveBeenCalled();
    expect(out).toContain(tr.workTeamLeave);
  });
});
