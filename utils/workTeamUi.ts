/**
 * utils/workTeamUi.ts — чисті правила екранів «Робочих команд» і бейджів
 * джерела доступу в «Учасниках» проєкту (B36, s4-api-contract.md §4).
 *
 * Без React і без I/O, щоб покрити тестом (`__tests__/work-teams.test.ts`).
 */
import type { Translations } from '@/store/translations';
import type { ProjectRoleName, WorkTeamLinkMaxRole, WorkTeamMemberRole } from './workTeamPolicy';

type StringKey = { [K in keyof Translations]: Translations[K] extends string ? K : never }[keyof Translations];

/** `{n}`/`{name}`… → значення. Невідомі плейсхолдери лишаються як є. */
export function fillTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) => (key in vars ? String(vars[key]) : m));
}

export const WORK_TEAM_ROLES: readonly WorkTeamMemberRole[] = ['admin', 'member', 'viewer'];

export function workTeamRoleKey(role: WorkTeamMemberRole): StringKey {
  return role === 'admin' ? 'workTeamRoleAdmin' : role === 'member' ? 'workTeamRoleMember' : 'workTeamRoleViewer';
}

export function projectRoleKey(role: ProjectRoleName | WorkTeamLinkMaxRole): StringKey {
  return role === 'owner' ? 'roleOwner' : role === 'manager' ? 'roleManager' : role === 'member' ? 'roleMember' : 'roleViewer';
}

const AUDIT_VERB_KEYS: Record<string, StringKey> = {
  team_created: 'workTeamAuditTeamCreated',
  team_renamed: 'workTeamAuditTeamRenamed',
  team_archived: 'workTeamAuditTeamArchived',
  member_invited: 'workTeamAuditMemberInvited',
  member_joined: 'workTeamAuditMemberJoined',
  member_declined: 'workTeamAuditMemberDeclined',
  member_role_changed: 'workTeamAuditMemberRoleChanged',
  member_removed: 'workTeamAuditMemberRemoved',
  member_left: 'workTeamAuditMemberLeft',
  project_linked: 'workTeamAuditProjectLinked',
  project_unlinked: 'workTeamAuditProjectUnlinked',
  link_role_changed: 'workTeamAuditLinkRoleChanged',
};

export function auditVerbKey(verb: string): StringKey {
  return AUDIT_VERB_KEYS[verb] ?? 'workTeamAuditUnknown';
}

/** Мінімум полів ProjectSummary, потрібний правилам нижче. */
export interface ProjectSummaryLike {
  id: string;
  name: string;
  role: ProjectRoleName;
  archived_at: string | null;
  isPrivate?: boolean;
  source?: 'owner' | 'direct' | 'work_team';
}

/**
 * Проєкти, які можна привʼязати (§4.3): я owner, проєкт не архівний,
 * ЯВНО неприватний (`isPrivate === false`; відсутнє поле = приватний, як
 * default `is_private=True`) і ще не привʼязаний до цієї команди.
 */
export function linkableProjects<T extends ProjectSummaryLike>(projects: readonly T[], linkedIds: readonly string[]): T[] {
  const linked = new Set(linkedIds);
  return projects.filter(p => p.role === 'owner' && !p.archived_at && p.isPrivate === false && !linked.has(p.id));
}

/** Мої власні приватні проєкти — показуємо неактивними з поясненням. */
export function ownPrivateProjects<T extends ProjectSummaryLike>(projects: readonly T[], linkedIds: readonly string[]): T[] {
  const linked = new Set(linkedIds);
  return projects.filter(p => p.role === 'owner' && !p.archived_at && p.isPrivate !== false && !linked.has(p.id));
}

/**
 * Які з привʼязаних (і видимих мені) проєктів ймовірно втратить людина, що
 * виходить/видаляється з команди. Сервер не віддає прев'ю (DELETE → 204), тож:
 *  - для себе — звужуємо за `source` мого ProjectSummary: `owner`/`direct`
 *    лишаються; `work_team` або невідоме джерело — показуємо (обережно);
 *  - для іншої людини — усі привʼязані видимі проєкти (точного джерела її
 *    доступу клієнт не знає), а текст пояснює, що пряме членство лишається.
 */
export function projectsAtRisk(
  linked: readonly { id: string; name: string }[],
  opts: { self: boolean; mySummaries?: readonly ProjectSummaryLike[] },
): { id: string; name: string }[] {
  if (!opts.self) return [...linked];
  const byId = new Map((opts.mySummaries ?? []).map(p => [p.id, p]));
  return linked.filter(p => {
    const s = byId.get(p.id);
    return !s || (s.source !== 'owner' && s.source !== 'direct');
  });
}

/**
 * «Повернути до успадкування» (§4.4): лише owner/manager, manager — не для
 * іншого manager; лише для учасника, в якого є і пряма, і командна роль
 * (`overridden`). Виключених (exclusion) у списку учасників немає взагалі,
 * тож для них дія з цього екрана недоступна.
 */
export function canInheritMember(
  actorRole: ProjectRoleName,
  member: { role: ProjectRoleName; overridden?: boolean; source?: string },
): boolean {
  if (member.overridden !== true) return false;
  if (member.role === 'owner' || member.source === 'owner') return false;
  if (actorRole === 'owner') return true;
  if (actorRole === 'manager') return member.role !== 'manager';
  return false;
}

/** Імена команд з усіх завантажених учасників — для підтвердження «зробити приватним». */
export function workTeamNamesFromMembers(members: readonly { workTeams?: { id: string; name: string }[] }[]): string[] {
  const seen = new Map<string, string>();
  for (const m of members) for (const t of m.workTeams ?? []) if (!seen.has(t.id)) seen.set(t.id, t.name);
  return [...seen.values()];
}
