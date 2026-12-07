/**
 * utils/recordMove.ts — чиста логіка «Перенести / Копіювати в…» (B38,
 * s4-api-contract.md §8, s4-b38-move.md §5, §9–10).
 *
 * Тут немає ні мережі, ні сховища — лише:
 *   - форми тіл `POST /api/records/move/preview/` і `POST /api/records/move/`;
 *   - сесія підтвердження (`MoveSession`): `moveId` генерується ОДИН раз на
 *     підтвердження і разом з усім тілом заморожується. Повтор після збою
 *     мережі / 5xx шле байт-у-байт те саме тіло (сервер хешує його:
 *     інше тіло з тим самим `moveId` → `409 move_id_reused`). Після
 *     `revision_conflict` / `move_blocked` / `destination_conflict` сервер
 *     нічого не закомітив — тіло скидається, а наступне підтвердження (уже на
 *     свіжому preview) отримує НОВИЙ `moveId`;
 *   - класифікація помилок виконання.
 *
 * Мережу інʼєктує викликач (`store/record-move.ts`, екран), тож логіку повтору
 * можна перевірити тестом без fetch.
 */
import { uuidV4 } from './uuid';

export const MOVABLE_COLLECTIONS = ['tasks', 'notes', 'meetings'] as const;
export type MovableCollection = (typeof MOVABLE_COLLECTIONS)[number];
export type MoveMode = 'move' | 'copy';

export function isMovableCollection(collection: string): collection is MovableCollection {
  return (MOVABLE_COLLECTIONS as readonly string[]).includes(collection);
}

/** Спільне тіло простору (§8). `personal` — завжди МІЙ особистий простір. */
export type MoveSpace = { space: 'personal' } | { space: 'project'; projectId: string };

export const PERSONAL_SPACE: MoveSpace = { space: 'personal' };

export function projectSpace(projectId: string): MoveSpace {
  return { space: 'project', projectId };
}

export function spaceKey(space: MoveSpace): string {
  return space.space === 'project' ? `project:${space.projectId}` : 'personal';
}

export function sameSpace(a: MoveSpace, b: MoveSpace): boolean {
  return spaceKey(a) === spaceKey(b);
}

/** Тіло preview (§8). `destLocalId` — обовʼязковий для copy, `null` для move. */
export interface MovePreviewRequest {
  mode: MoveMode;
  collection: MovableCollection;
  source: MoveSpace & { localId: string };
  destination: MoveSpace;
  destLocalId: string | null;
}

/** Тіло виконання: те саме + `moveId` і `baseRevision` з preview. */
export interface MoveCommitBody extends MovePreviewRequest {
  moveId: string;
  baseRevision: number;
}

export interface MoveAudiencePerson { userId: number; name: string }

export interface MoveFieldChange {
  field: string;
  from: unknown;
  to: unknown;
  reason: string;
}

export interface MoveCarried {
  comments: number;
  noteAttachments: number;
  meetingAudio: number;
  resultFiles: { repointed: number; copied: number };
  revisions: number;
}

export interface MovePreview {
  sourceRevision: number;
  destination: MoveSpace & { name?: string };
  allowed: boolean;
  blockers: string[];
  warnings: string[];
  audience: { gained: MoveAudiencePerson[]; lost: MoveAudiencePerson[]; unchangedCount: number };
  fieldChanges: MoveFieldChange[];
  carried: MoveCarried;
}

export interface MoveResult {
  moveId: string;
  replayed: boolean;
  mode: MoveMode;
  source: MoveSpace & { localId: string; revision: number; cursor: number };
  destination: MoveSpace & { localId: string; revision: number; cursor: number };
  carried: MoveCarried;
}

export const MOVE_BLOCKERS = [
  'no_source_delete_right', 'no_dest_create_right', 'integration_bound', 'result_files_to_personal',
  'comments_from_others_to_personal', 'destination_conflict', 'quota_exceeded', 'same_space',
] as const;

/** Префікс нового `local_id` для copy — той самий вигляд, що й в інших колекцій (`cm-<uuid4>`). */
const COPY_PREFIX: Record<MovableCollection, string> = { tasks: 't', notes: 'n', meetings: 'm' };

/** Новий `local_id` копії (≤ 64 символи — `RecordMove.dest_local_id`). */
export function newCopyLocalId(collection: MovableCollection, uuid: () => string = uuidV4): string {
  return `${COPY_PREFIX[collection]}-${uuid()}`;
}

export function buildPreviewRequest(args: {
  mode: MoveMode;
  collection: MovableCollection;
  localId: string;
  source: MoveSpace;
  destination: MoveSpace;
  /** Лише для copy; для move ігнорується (перенос зберігає `local_id`). */
  destLocalId?: string | null;
}): MovePreviewRequest {
  const source = args.source.space === 'project'
    ? { space: 'project' as const, projectId: args.source.projectId, localId: args.localId }
    : { space: 'personal' as const, localId: args.localId };
  const destination: MoveSpace = args.destination.space === 'project'
    ? { space: 'project', projectId: args.destination.projectId }
    : { space: 'personal' };
  if (args.mode === 'copy' && !args.destLocalId) throw new Error('copy requires destLocalId');
  return {
    mode: args.mode,
    collection: args.collection,
    source,
    destination,
    destLocalId: args.mode === 'copy' ? args.destLocalId ?? null : null,
  };
}

// ─── Нормалізація відповіді preview (сервер нової фічі ще молодий) ──────────

function arr<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

function num(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}

export function normalizePreview(raw: unknown): MovePreview {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const audience = (r.audience && typeof r.audience === 'object' ? r.audience : {}) as Record<string, unknown>;
  const carried = (r.carried && typeof r.carried === 'object' ? r.carried : {}) as Record<string, unknown>;
  const files = (carried.resultFiles && typeof carried.resultFiles === 'object' ? carried.resultFiles : {}) as Record<string, unknown>;
  const dest = (r.destination && typeof r.destination === 'object' ? r.destination : { space: 'personal' }) as MovePreview['destination'];
  const blockers = arr<string>(r.blockers).filter(b => typeof b === 'string');
  return {
    sourceRevision: num(r.sourceRevision),
    destination: dest,
    // Будь-який блокер вимикає підтвердження, навіть якщо `allowed` прийшов true.
    allowed: r.allowed === true && blockers.length === 0,
    blockers,
    warnings: arr<string>(r.warnings).filter(w => typeof w === 'string'),
    audience: {
      gained: arr<MoveAudiencePerson>(audience.gained),
      lost: arr<MoveAudiencePerson>(audience.lost),
      unchangedCount: num(audience.unchangedCount),
    },
    fieldChanges: arr<MoveFieldChange>(r.fieldChanges).filter(f => f && typeof f.field === 'string'),
    carried: {
      comments: num(carried.comments),
      noteAttachments: num(carried.noteAttachments),
      meetingAudio: num(carried.meetingAudio),
      resultFiles: { repointed: num(files.repointed), copied: num(files.copied) },
      revisions: num(carried.revisions),
    },
  };
}

// ─── Помилки виконання ───────────────────────────────────────────────────────

/** Мінімальна форма помилки, яку ми розрізняємо (ApiError / OfflineError з store/api.ts). */
export interface MoveErrorLike {
  name?: string;
  status?: number;
  code?: string;
  details?: Record<string, unknown>;
}

export type MoveFailureKind =
  /** Результат невідомий (мережа, таймаут, 5xx, 429, офлайн) — повтор тим самим тілом. */
  | 'retry'
  /** Джерело змінилось після preview — перечитати preview, нове підтвердження. */
  | 'revision_conflict'
  /** Сервер під блокуванням знайшов блокер — перечитати preview. */
  | 'blocked'
  /** У цілі вже живий запис з тим самим local_id. */
  | 'destination_conflict'
  /** Все інше (400 invalid_move, 404, 422, move_id_reused, 403) — нічого не закомічено. */
  | 'fatal';

export function classifyMoveError(error: unknown): MoveFailureKind {
  const e = (error && typeof error === 'object' ? error : {}) as MoveErrorLike;
  if (e.name === 'OfflineError') return 'retry';
  const status = typeof e.status === 'number' ? e.status : -1;
  if (status === 0 || status === 429 || status >= 500) return 'retry';
  if (status === 409 && e.code === 'revision_conflict') return 'revision_conflict';
  if (status === 409 && e.code === 'move_blocked') return 'blocked';
  if (status === 409 && e.code === 'destination_conflict') return 'destination_conflict';
  if (status === -1 && !e.code) return 'retry'; // невідома не-HTTP помилка: стан сервера невідомий
  return 'fatal';
}

/** Блокери з `409 move_blocked` (`fields.blockers`, envelope `{code, detail, fields}`). */
export function blockersFromError(error: unknown): string[] {
  const details = (error as MoveErrorLike | null)?.details;
  const fields = details && typeof details.fields === 'object' && details.fields ? details.fields as Record<string, unknown> : null;
  return arr<string>(fields?.blockers).filter(b => typeof b === 'string');
}

// ─── Сесія підтвердження ─────────────────────────────────────────────────────

export type MoveAttemptOutcome =
  | { ok: true; result: MoveResult; body: MoveCommitBody }
  | { ok: false; kind: MoveFailureKind; error: unknown; body: MoveCommitBody; blockers: string[] };

export interface MoveSession {
  readonly request: MovePreviewRequest;
  /** Заморожене тіло поточного підтвердження; `null` — підтвердження ще не було / скинуте. */
  readonly pending: MoveCommitBody | null;
  /**
   * Виконати (або повторити) підтвердження на основі `preview`. Якщо є
   * заморожене тіло (попередня спроба впала з результатом «невідомо») —
   * шлеться РІВНО воно, з тим самим `moveId`. Інакше заморожується нове тіло
   * з новим `moveId` і `baseRevision = preview.sourceRevision`.
   */
  commit(preview: MovePreview, post: (body: MoveCommitBody) => Promise<MoveResult>): Promise<MoveAttemptOutcome>;
  /** Явно скинути заморожене тіло (наприклад, людина змінила ціль чи режим). */
  reset(): void;
}

export function createMoveSession(request: MovePreviewRequest, newMoveId: () => string = uuidV4): MoveSession {
  let pending: MoveCommitBody | null = null;
  return {
    request,
    get pending() { return pending; },
    async commit(preview, post) {
      const body: MoveCommitBody = pending ?? {
        ...request,
        source: { ...request.source },
        destination: { ...request.destination },
        moveId: newMoveId(),
        baseRevision: preview.sourceRevision,
      };
      pending = body;
      try {
        const result = await post(body);
        pending = null;
        return { ok: true, result, body };
      } catch (error) {
        const kind = classifyMoveError(error);
        // Лише «результат невідомий» тримає тіло для повтору; решта — сервер
        // відповів відмовою, нічого не закомітив, і наступне підтвердження
        // буде новим (з новим moveId на свіжому preview).
        if (kind !== 'retry') pending = null;
        return { ok: false, kind, error, body, blockers: kind === 'blocked' ? blockersFromError(error) : [] };
      }
    },
    reset() { pending = null; },
  };
}
