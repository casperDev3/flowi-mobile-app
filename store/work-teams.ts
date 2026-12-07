/**
 * store/work-teams.ts — REST-обгортка «Робочих команд» (B36,
 * docs/specs/s4-api-contract.md §4.1–4.3, §4.5) + WS-сигнал
 * `work_teams_changed` (§4.6).
 *
 * «Робоча команда» — постійна група людей над проєктами. НЕ плутати з
 * «командою проєкту» (`store/project-team.ts` — учасники одного проєкту).
 *
 * Стиль той самий, що в `store/project-team.ts`: кожен виклик кидає
 * `ApiError`/`OfflineError` далі, екран сам показує повідомлення через
 * `workTeamErrorKey` (жодного серверного `detail` у UI — він лише українською,
 * а застосунок має і англійську).
 *
 * Без кешу: склад команди й привʼязки визначають доступ, тож екран завжди
 * читає мережу заново (той самий принцип, що й в екрані Учасників проєкту).
 */
import { apiFetch, ApiError, OfflineError } from './api';
import type { Translations } from './translations';
import type { ProjectRoleName, WorkTeamLinkMaxRole, WorkTeamMemberRole, WorkTeamMemberStatus } from '@/utils/workTeamPolicy';

// ─── Типи (§4.1–4.5) ─────────────────────────────────────────────────────────

export interface WorkTeamSummary {
  id: string;
  name: string;
  myRole: WorkTeamMemberRole;
  myStatus: WorkTeamMemberStatus;
  memberCount: number;
  /** Лише проєкти, які бачу я. */
  projectCount: number;
  archivedAt: string | null;
}

export interface WorkTeamMember {
  userId: number;
  name: string;
  /** Бачать лише admin команди. */
  email?: string;
  role: WorkTeamMemberRole;
  status: WorkTeamMemberStatus;
}

export interface WorkTeamProjectLink {
  id: string;
  name: string;
  maxRole: WorkTeamLinkMaxRole;
  myRole: ProjectRoleName | null;
  linkedAt?: string;
}

export interface WorkTeamDetail {
  id: string;
  name: string;
  myRole: WorkTeamMemberRole;
  myStatus: WorkTeamMemberStatus;
  archivedAt: string | null;
  members: WorkTeamMember[];
  /** Лише проєкти, де я маю ProjectMember. */
  projects: WorkTeamProjectLink[];
}

/**
 * `WorkTeamOut` у контракті не описаний окремо — це обʼєкт команди з тими ж
 * полями, що в списку/деталі; гарантовано лише `id` і `name`.
 */
export type WorkTeamOut = Partial<WorkTeamSummary> & Partial<Pick<WorkTeamDetail, 'members' | 'projects'>> & { id: string; name: string };

export interface WorkTeamAuditEvent {
  id: number;
  verb: WorkTeamAuditVerb | string;
  actor: { userId: number; name: string } | null;
  subjectUser: { userId: number; name: string } | null;
  /** null — проєкту немає або я його не бачу (назва прихована). */
  project: { id: string; name: string } | null;
  changes: { role?: string; maxRole?: string; name?: string; status?: string; affectedProjects?: number };
  createdAt: string;
}

export const WORK_TEAM_AUDIT_VERBS = [
  'team_created', 'team_renamed', 'team_archived',
  'member_invited', 'member_joined', 'member_declined', 'member_role_changed', 'member_removed', 'member_left',
  'project_linked', 'project_unlinked', 'link_role_changed',
] as const;
export type WorkTeamAuditVerb = (typeof WORK_TEAM_AUDIT_VERBS)[number];

export const WORK_TEAM_NAME_MAX = 120;

const base = (id: string) => `/work-teams/${encodeURIComponent(id)}`;

// ─── Нормалізація (сервер нової сутності ще молодий — терпимо до відсутніх полів) ─

function asArray<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

function normalizeDetail(raw: WorkTeamDetail): WorkTeamDetail {
  return {
    ...raw,
    archivedAt: raw.archivedAt ?? null,
    members: asArray<WorkTeamMember>(raw.members),
    projects: asArray<WorkTeamProjectLink>(raw.projects),
  };
}

// ─── Команди (§4.1) ──────────────────────────────────────────────────────────

export async function listWorkTeams(): Promise<WorkTeamSummary[]> {
  const res = await apiFetch<{ results?: WorkTeamSummary[] }>('/work-teams/');
  return asArray<WorkTeamSummary>(res?.results);
}

/** Клієнтська перевірка §4.1 `invalid_name`: порожньо або > 120 символів. */
export function isValidWorkTeamName(name: string): boolean {
  const t = name.trim();
  return t.length > 0 && t.length <= WORK_TEAM_NAME_MAX;
}

export async function createWorkTeam(name: string): Promise<WorkTeamOut> {
  return apiFetch<WorkTeamOut>('/work-teams/', { method: 'POST', body: { name: name.trim() } });
}

export async function getWorkTeam(id: string): Promise<WorkTeamDetail> {
  return normalizeDetail(await apiFetch<WorkTeamDetail>(`${base(id)}/`));
}

export async function renameWorkTeam(id: string, name: string): Promise<WorkTeamOut> {
  return apiFetch<WorkTeamOut>(`${base(id)}/`, { method: 'PATCH', body: { name: name.trim() } });
}

export async function archiveWorkTeam(id: string): Promise<WorkTeamOut> {
  return apiFetch<WorkTeamOut>(`${base(id)}/archive/`, { method: 'POST' });
}

/** 409 `work_team_has_projects`, якщо є привʼязки. */
export async function deleteWorkTeam(id: string): Promise<void> {
  await apiFetch(`${base(id)}/`, { method: 'DELETE' });
}

// ─── Учасники (§4.2) ─────────────────────────────────────────────────────────

export async function listWorkTeamMembers(id: string): Promise<WorkTeamMember[]> {
  const res = await apiFetch<{ results?: WorkTeamMember[] }>(`${base(id)}/members/`);
  return asArray<WorkTeamMember>(res?.results);
}

/** Запрошення: відповідь зі `status: 'pending'`. Акаунт мусить існувати (`404 user_not_found`). */
export async function inviteWorkTeamMember(id: string, email: string, role: WorkTeamMemberRole): Promise<WorkTeamMember> {
  return apiFetch<WorkTeamMember>(`${base(id)}/members/`, { method: 'POST', body: { email: email.trim(), role } });
}

/** Прийняти запрошення. `affectedProjects` — скільки проєктів відкрилось. */
export async function acceptWorkTeam(id: string): Promise<WorkTeamOut & { affectedProjects?: number }> {
  return apiFetch<WorkTeamOut & { affectedProjects?: number }>(`${base(id)}/accept/`, { method: 'POST' });
}

export async function declineWorkTeam(id: string): Promise<void> {
  await apiFetch(`${base(id)}/decline/`, { method: 'POST' });
}

export async function changeWorkTeamMemberRole(id: string, userId: number, role: WorkTeamMemberRole): Promise<WorkTeamMember> {
  return apiFetch<WorkTeamMember>(`${base(id)}/members/${userId}/`, { method: 'PATCH', body: { role } });
}

/** admin видаляє будь-кого; будь-хто — себе (вихід). */
export async function removeWorkTeamMember(id: string, userId: number): Promise<void> {
  await apiFetch(`${base(id)}/members/${userId}/`, { method: 'DELETE' });
}

// ─── Привʼязка проєктів (§4.3) ────────────────────────────────────────────────

export async function listWorkTeamProjects(id: string): Promise<WorkTeamProjectLink[]> {
  const res = await apiFetch<{ results?: WorkTeamProjectLink[] }>(`${base(id)}/projects/`);
  return asArray<WorkTeamProjectLink>(res?.results);
}

export async function linkWorkTeamProject(
  id: string,
  projectId: string,
  maxRole: WorkTeamLinkMaxRole,
): Promise<WorkTeamProjectLink & { affectedMembers?: number }> {
  return apiFetch<WorkTeamProjectLink & { affectedMembers?: number }>(`${base(id)}/projects/`, {
    method: 'POST',
    body: { projectId, maxRole },
  });
}

export async function changeWorkTeamLinkRole(id: string, projectId: string, maxRole: WorkTeamLinkMaxRole): Promise<WorkTeamProjectLink> {
  return apiFetch<WorkTeamProjectLink>(`${base(id)}/projects/${encodeURIComponent(projectId)}/`, {
    method: 'PATCH',
    body: { maxRole },
  });
}

export async function unlinkWorkTeamProject(id: string, projectId: string): Promise<void> {
  await apiFetch(`${base(id)}/projects/${encodeURIComponent(projectId)}/`, { method: 'DELETE' });
}

// ─── Аудит (§4.5, лише admin) ─────────────────────────────────────────────────

export async function fetchWorkTeamAudit(
  id: string,
  opts: { before?: number | null; limit?: number } = {},
): Promise<{ results: WorkTeamAuditEvent[]; next: number | null }> {
  const params: string[] = [];
  if (opts.before != null) params.push(`before=${encodeURIComponent(String(opts.before))}`);
  params.push(`limit=${opts.limit ?? 50}`);
  const res = await apiFetch<{ results?: WorkTeamAuditEvent[]; next?: number | null }>(`${base(id)}/audit/?${params.join('&')}`);
  return { results: asArray<WorkTeamAuditEvent>(res?.results), next: typeof res?.next === 'number' ? res.next : null };
}

// ─── Помилки (§5) → ключ перекладу ──────────────────────────────────────────

type StringKey = { [K in keyof Translations]: Translations[K] extends string ? K : never }[keyof Translations];

/** Код помилки §5, що стосується робочих команд і привʼязок → ключ `tr`. */
export const WORK_TEAM_ERROR_KEYS: Readonly<Record<string, StringKey>> = {
  work_team_not_found: 'workTeamErrNotFound',
  project_not_found: 'workTeamErrProjectNotFound',
  user_not_found: 'workTeamErrUserNotFound',
  forbidden: 'workTeamErrForbidden',
  invalid_name: 'workTeamErrInvalidName',
  invalid_role: 'workTeamErrInvalidRole',
  work_team_last_admin: 'workTeamErrLastAdmin',
  work_team_has_projects: 'workTeamErrHasProjects',
  already_member: 'workTeamErrAlreadyMember',
  already_linked: 'workTeamErrAlreadyLinked',
  project_private: 'workTeamErrProjectPrivate',
  work_team_limit: 'workTeamErrLimit',
  owner_cannot_leave: 'workTeamErrOwnerCannotLeave',
};

export function workTeamErrorKey(error: unknown): StringKey {
  if (error instanceof OfflineError) return 'workTeamErrOffline';
  if (error instanceof ApiError) {
    const known = WORK_TEAM_ERROR_KEYS[error.code];
    if (known) return known;
    if (error.status === 0) return 'workTeamErrNetwork';
    if (error.status === 403) return 'workTeamErrForbidden';
  }
  return 'workTeamErrGeneric';
}

export function workTeamErrorMessage(error: unknown, tr: Translations): string {
  return tr[workTeamErrorKey(error)];
}

// ─── WS `work_teams_changed` (ws/user/, без payload) ─────────────────────────

const changedListeners = new Set<() => void>();

/** Екрани «Робочих команд» перечитують дані на цей сигнал. */
export function subscribeWorkTeamsChanged(listener: () => void): () => void {
  changedListeners.add(listener);
  return () => { changedListeners.delete(listener); };
}

/** Викликає рушій особистого синку (`store/sync-engine.tsx`). */
export function emitWorkTeamsChanged(): void {
  for (const listener of [...changedListeners]) {
    try {
      listener();
    } catch (e) {
      if (__DEV__) console.warn('[work-teams] слухач work_teams_changed упав:', e);
    }
  }
}
