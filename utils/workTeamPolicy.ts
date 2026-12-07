/**
 * utils/workTeamPolicy.ts — ефективна роль у проєкті з урахуванням робочих
 * команд (docs/specs/s4-api-contract.md §6, B36).
 *
 * Чиста функція без I/O: та сама таблиця правил, що й серверна
 * `core/access_grants.py:effective_role` і веб `lib/work-team-policy`.
 * Паритет перевіряє спільна фікстура `__tests__/fixtures/effective-role-matrix.json`
 * (три байт-ідентичні копії), тест — `__tests__/work-team-policy.test.ts`.
 *
 * Клієнт НЕ вирішує доступ сам — істина на сервері. Модуль потрібен, щоб UI
 * однаково з сервером пояснював «звідки роль» і що станеться після дії.
 *
 * Порядок правил важливий (§6):
 *  1. власник проєкту → owner / owner (команда ніколи не створює owner);
 *  2. exclusion → null;
 *  3. direct-грант → його роль / direct (override вгору або вниз);
 *  4. приватний проєкт → null (командні гранти ігноруються);
 *  5. max по активних привʼязаних грантах неархівних команд з
 *     min(map[teamMemberRole], linkMaxRole) → work_team;
 *  6. інакше null.
 */

export type ProjectRoleName = 'viewer' | 'member' | 'manager' | 'owner';
export type WorkTeamMemberRole = 'admin' | 'member' | 'viewer';
export type WorkTeamMemberStatus = 'active' | 'pending';
export type WorkTeamLinkMaxRole = 'member' | 'viewer';
export type AccessDerived = 'owner' | 'direct' | 'work_team';

/** Від найслабшої до найсильнішої. */
export const ROLE_ORDER: readonly ProjectRoleName[] = ['viewer', 'member', 'manager', 'owner'];

/** Роль у команді ≠ роль у проєкті: admin команди в проєкті лише member. */
export const WORK_TEAM_ROLE_TO_PROJECT_ROLE: Readonly<Record<WorkTeamMemberRole, ProjectRoleName>> = {
  admin: 'member',
  member: 'member',
  viewer: 'viewer',
};

/** Дозволені стелі привʼязки команди до проєкту. */
export const LINK_MAX_ROLES: readonly WorkTeamLinkMaxRole[] = ['member', 'viewer'];

export interface WorkTeamGrantInput {
  teamMemberRole: WorkTeamMemberRole;
  teamMemberStatus: WorkTeamMemberStatus;
  linkMaxRole: WorkTeamLinkMaxRole;
  /** Чи привʼязаний цей проєкт до цієї команди. */
  linked: boolean;
  /** WorkTeam.archived_at != null */
  teamArchived: boolean;
}

export interface EffectiveRoleInput {
  isProjectOwner: boolean;
  directRole: ProjectRoleName | null;
  excluded: boolean;
  projectPrivate: boolean;
  teamGrants: readonly WorkTeamGrantInput[];
}

export interface EffectiveRoleResult {
  role: ProjectRoleName | null;
  derived: AccessDerived | null;
}

export function roleRank(role: ProjectRoleName | null): number {
  return role == null ? -1 : ROLE_ORDER.indexOf(role);
}

function minRole(a: ProjectRoleName, b: ProjectRoleName): ProjectRoleName {
  return roleRank(a) <= roleRank(b) ? a : b;
}

/** Роль, яку дає ОДИН командний грант, або null, якщо він не діє. */
export function workTeamGrantRole(grant: WorkTeamGrantInput): ProjectRoleName | null {
  if (grant.teamMemberStatus !== 'active' || !grant.linked || grant.teamArchived) return null;
  const mapped = WORK_TEAM_ROLE_TO_PROJECT_ROLE[grant.teamMemberRole];
  if (!mapped || !(LINK_MAX_ROLES as readonly string[]).includes(grant.linkMaxRole)) return null;
  return minRole(mapped, grant.linkMaxRole);
}

export function effectiveRole(input: EffectiveRoleInput): EffectiveRoleResult {
  // 1
  if (input.isProjectOwner) return { role: 'owner', derived: 'owner' };
  // 2
  if (input.excluded) return { role: null, derived: null };
  // 3
  if (input.directRole) return { role: input.directRole, derived: 'direct' };
  // 4
  if (input.projectPrivate) return { role: null, derived: null };
  // 5
  let best: ProjectRoleName | null = null;
  for (const grant of input.teamGrants) {
    const r = workTeamGrantRole(grant);
    if (r && roleRank(r) > roleRank(best)) best = r;
  }
  if (best) return { role: best, derived: 'work_team' };
  // 6
  return { role: null, derived: null };
}
