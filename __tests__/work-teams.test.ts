/**
 * B36 «Робочі команди» — клієнт API (s4-api-contract.md §4), мапа помилок §5
 * на переклади, WS-сигнал `work_teams_changed`, правила UI (utils/workTeamUi).
 */
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
  removeItem: jest.fn(async () => {}),
}));
jest.mock('../store/api', () => {
  const actual = jest.requireActual('../store/api');
  return { ...actual, apiFetch: jest.fn() };
});

import { apiFetch, ApiError, OfflineError } from '../store/api';
import { allTranslations } from '../store/translations';
import { inheritProjectMember, setProjectVisibility } from '../store/project-team';
import {
  acceptWorkTeam,
  changeWorkTeamLinkRole,
  changeWorkTeamMemberRole,
  createWorkTeam,
  declineWorkTeam,
  deleteWorkTeam,
  emitWorkTeamsChanged,
  fetchWorkTeamAudit,
  getWorkTeam,
  inviteWorkTeamMember,
  isValidWorkTeamName,
  linkWorkTeamProject,
  listWorkTeams,
  removeWorkTeamMember,
  subscribeWorkTeamsChanged,
  unlinkWorkTeamProject,
  WORK_TEAM_AUDIT_VERBS,
  WORK_TEAM_ERROR_KEYS,
  workTeamErrorKey,
  workTeamErrorMessage,
} from '../store/work-teams';
import {
  auditVerbKey,
  canInheritMember,
  fillTemplate,
  linkableProjects,
  ownPrivateProjects,
  projectsAtRisk,
  workTeamNamesFromMembers,
} from '../utils/workTeamUi';

const mockFetch = apiFetch as jest.MockedFunction<typeof apiFetch>;

beforeEach(() => mockFetch.mockReset());

describe('API клієнт /api/work-teams/*', () => {
  it('URL, методи й тіла відповідають §4.1–4.5', async () => {
    mockFetch.mockResolvedValue({ results: [], id: 't', name: 'X' } as never);
    await listWorkTeams();
    await createWorkTeam('  Дизайн ');
    await getWorkTeam('t 1');
    await inviteWorkTeamMember('t', ' a@b.ua ', 'viewer');
    await acceptWorkTeam('t');
    await declineWorkTeam('t');
    await changeWorkTeamMemberRole('t', 7, 'admin');
    await removeWorkTeamMember('t', 7);
    await linkWorkTeamProject('t', 'p-1', 'viewer');
    await changeWorkTeamLinkRole('t', 'p-1', 'member');
    await unlinkWorkTeamProject('t', 'p-1');
    await deleteWorkTeam('t');
    await fetchWorkTeamAudit('t', { before: 880 });
    await setProjectVisibility('p-1', true);
    await inheritProjectMember('p-1', 9);
    expect(mockFetch.mock.calls.map(([url, init]) => [url, (init as { method?: string } | undefined)?.method ?? 'GET', (init as { body?: unknown } | undefined)?.body])).toEqual([
      ['/work-teams/', 'GET', undefined],
      ['/work-teams/', 'POST', { name: 'Дизайн' }],
      ['/work-teams/t%201/', 'GET', undefined],
      ['/work-teams/t/members/', 'POST', { email: 'a@b.ua', role: 'viewer' }],
      ['/work-teams/t/accept/', 'POST', undefined],
      ['/work-teams/t/decline/', 'POST', undefined],
      ['/work-teams/t/members/7/', 'PATCH', { role: 'admin' }],
      ['/work-teams/t/members/7/', 'DELETE', undefined],
      ['/work-teams/t/projects/', 'POST', { projectId: 'p-1', maxRole: 'viewer' }],
      ['/work-teams/t/projects/p-1/', 'PATCH', { maxRole: 'member' }],
      ['/work-teams/t/projects/p-1/', 'DELETE', undefined],
      ['/work-teams/t/', 'DELETE', undefined],
      ['/work-teams/t/audit/?before=880&limit=50', 'GET', undefined],
      ['/projects/p-1/visibility/', 'PATCH', { isPrivate: true }],
      ['/projects/p-1/members/9/inherit/', 'POST', undefined],
    ]);
  });

  it('getWorkTeam терпить відсутні members/projects', async () => {
    mockFetch.mockResolvedValue({ id: 't', name: 'X', myRole: 'member', myStatus: 'active' } as never);
    const d = await getWorkTeam('t');
    expect(d.members).toEqual([]);
    expect(d.projects).toEqual([]);
    expect(d.archivedAt).toBeNull();
  });

  it('inherit: 204 → null (доступу не стало), 200 → учасник', async () => {
    mockFetch.mockResolvedValueOnce(undefined as never);
    expect(await inheritProjectMember('p', 1)).toBeNull();
    const member = { user: { id: 1, name: 'A', email: 'a@x' }, role: 'member', joined_at: '', invited_by: null, source: 'work_team' };
    mockFetch.mockResolvedValueOnce(member as never);
    expect(await inheritProjectMember('p', 1)).toEqual(member);
  });

  it('audit: next — число або null', async () => {
    mockFetch.mockResolvedValueOnce({ results: [{ id: 1 }], next: 880 } as never);
    expect((await fetchWorkTeamAudit('t')).next).toBe(880);
    mockFetch.mockResolvedValueOnce({ results: [] } as never);
    expect((await fetchWorkTeamAudit('t')).next).toBeNull();
  });

  it('назва: 1..120 після trim', () => {
    expect(isValidWorkTeamName('   ')).toBe(false);
    expect(isValidWorkTeamName('a'.repeat(120))).toBe(true);
    expect(isValidWorkTeamName('a'.repeat(121))).toBe(false);
  });
});

describe('помилки §5 → переклад', () => {
  const codes = [
    'work_team_not_found', 'project_not_found', 'user_not_found', 'forbidden', 'invalid_name', 'invalid_role',
    'work_team_last_admin', 'work_team_has_projects', 'already_member', 'already_linked', 'project_private',
    'work_team_limit', 'owner_cannot_leave',
  ];

  it('кожен код B36 має свій ключ, і він непорожній в uk та en', () => {
    for (const code of codes) {
      const key = workTeamErrorKey(new ApiError(409, code, 'серверний текст'));
      expect(key).toBe(WORK_TEAM_ERROR_KEYS[code]);
      expect(allTranslations.uk[key].length).toBeGreaterThan(0);
      expect(allTranslations.en[key].length).toBeGreaterThan(0);
      expect(allTranslations.en[key]).not.toBe(allTranslations.uk[key]);
    }
    expect(Object.keys(WORK_TEAM_ERROR_KEYS).sort()).toEqual([...codes].sort());
  });

  it('серверний detail не показується; офлайн/мережа/невідоме — свої тексти', () => {
    expect(workTeamErrorMessage(new ApiError(409, 'already_linked', 'Server detail'), allTranslations.en)).toBe(allTranslations.en.workTeamErrAlreadyLinked);
    expect(workTeamErrorKey(new OfflineError())).toBe('workTeamErrOffline');
    expect(workTeamErrorKey(new ApiError(0, 'network', 'x'))).toBe('workTeamErrNetwork');
    expect(workTeamErrorKey(new ApiError(403, 'weird', 'x'))).toBe('workTeamErrForbidden');
    expect(workTeamErrorKey(new ApiError(500, 'server_error', 'x'))).toBe('workTeamErrGeneric');
    expect(workTeamErrorKey(new Error('x'))).toBe('workTeamErrGeneric');
  });
});

describe('WS work_teams_changed', () => {
  it('слухачі викликаються; відписка працює; падіння слухача не ламає інших', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const a = jest.fn();
    const b = jest.fn(() => { throw new Error('boom'); });
    const offA = subscribeWorkTeamsChanged(a);
    const offB = subscribeWorkTeamsChanged(b);
    emitWorkTeamsChanged();
    expect(a).toHaveBeenCalledTimes(1);
    offA();
    emitWorkTeamsChanged();
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(2);
    offB();
    warn.mockRestore();
  });
});

describe('правила UI', () => {
  const proj = (id: string, extra: Partial<{ role: 'owner' | 'manager' | 'member' | 'viewer'; isPrivate: boolean; archived_at: string | null; source: 'owner' | 'direct' | 'work_team' }>) =>
    ({ id, name: id.toUpperCase(), role: 'owner' as const, archived_at: null, ...extra });

  it('привʼязати можна лише власний, неархівний, ЯВНО неприватний, ще не привʼязаний', () => {
    const list = [
      proj('a', { isPrivate: false }),
      proj('b', { isPrivate: true }),
      proj('c', {}), // старий сервер — вважаємо приватним
      proj('d', { isPrivate: false, role: 'manager' }),
      proj('e', { isPrivate: false, archived_at: '2026-01-01' }),
      proj('f', { isPrivate: false }),
    ];
    expect(linkableProjects(list, ['f']).map(p => p.id)).toEqual(['a']);
    expect(ownPrivateProjects(list, ['f']).map(p => p.id)).toEqual(['b', 'c']);
  });

  it('projectsAtRisk: для себе прямий/власний доступ лишається, невідоме — показуємо', () => {
    const linked = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }, { id: 'd', name: 'D' }];
    const mine = [proj('a', { source: 'direct' }), proj('b', { source: 'work_team' }), proj('c', { source: 'owner' })];
    expect(projectsAtRisk(linked, { self: true, mySummaries: mine }).map(p => p.id)).toEqual(['b', 'd']);
    expect(projectsAtRisk(linked, { self: false }).map(p => p.id)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('inherit: лише overridden; owner — будь-кому крім власника; manager — не іншому manager', () => {
    expect(canInheritMember('owner', { role: 'member', overridden: true })).toBe(true);
    expect(canInheritMember('owner', { role: 'member', overridden: false })).toBe(false);
    expect(canInheritMember('owner', { role: 'member' })).toBe(false);
    expect(canInheritMember('owner', { role: 'owner', overridden: true })).toBe(false);
    expect(canInheritMember('owner', { role: 'manager', overridden: true })).toBe(true);
    expect(canInheritMember('manager', { role: 'manager', overridden: true })).toBe(false);
    expect(canInheritMember('manager', { role: 'viewer', overridden: true })).toBe(true);
    expect(canInheritMember('member', { role: 'viewer', overridden: true })).toBe(false);
  });

  it('аудит: кожне дієслово контракту має переклад, невідоме — загальний', () => {
    for (const verb of WORK_TEAM_AUDIT_VERBS) expect(auditVerbKey(verb)).not.toBe('workTeamAuditUnknown');
    expect(auditVerbKey('something_new')).toBe('workTeamAuditUnknown');
  });

  it('fillTemplate і імена команд без дублів', () => {
    expect(fillTemplate('{n} з {m} {x}', { n: 1, m: 'двох' })).toBe('1 з двох {x}');
    expect(workTeamNamesFromMembers([
      { workTeams: [{ id: '1', name: 'Дизайн' }] },
      { workTeams: [{ id: '1', name: 'Дизайн' }, { id: '2', name: 'QA' }] },
      {},
    ])).toEqual(['Дизайн', 'QA']);
  });
});
