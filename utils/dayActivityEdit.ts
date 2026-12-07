/**
 * utils/dayActivityEdit.ts — правка «Активності дня»: змінити/видалити
 * завершену сесію і «Очистити проміжок».
 *
 * Чистий модуль (без RN і сховища), дзеркало вебового `lib/day-activity-edit.ts`:
 * обидва клієнти мусять різати сесії ОДНАКОВО, інакше та сама дія на двох
 * пристроях дає різні записи, які LWW потім переписує навпереміну.
 *
 * Навіщо. 2026-11-26 таймер, забутий на ніч (21:08→07:47), зіпсував день, і
 * видалення дзеркала в `time_entries` не допомогло: графік читає ВКЛАДЕНІ
 * сесії (`task.timeEntries` / `meeting.timeEntries`), а міграція на старті
 * (utils/timeMigration.ts) з них же відновлює дзеркала. Тож джерело правди —
 * вкладена сесія, і правка йде саме в неї; дзеркала лише підтягуються слідом
 * (`reconcileMirrors`), щоб екрани «Час» показували те саме, а міграція не
 * мала чого «воскрешати».
 *
 * Правила (однакові на мобільному й у вебі):
 *  • усе в мілісекундах; запис після правки ЗАВЖДИ має `endedAt`, а
 *    `duration = floor((end - start) / 1000)` секунд;
 *  • старий запис без `endedAt` — кінець = start + duration;
 *  • «Очистити проміжок» [from, to): сесія цілком усередині — видаляється;
 *    перекриває край — обрізається; накриває весь проміжок — ділиться на дві;
 *    шматок коротший за 1 с відкидається;
 *  • друга половина поділу отримує ДЕТЕРМІНОВАНИЙ id `<id>~<to у base36>`:
 *    та сама дія на двох пристроях сходиться в один запис;
 *  • «прибрано X хв» — сума по сесіях (до − після), а не обʼєднання проміжків.
 */
import { migratedEntryId, sessionKeys } from './timeMigration';

export interface SessionEntry {
  id: string;
  startedAt: string;
  endedAt?: string;
  duration: number;
}

export type SessionSourceKind = 'task' | 'meeting';

export interface SessionSource {
  kind: SessionSourceKind;
  id: string;
  title: string;
  projectId?: string;
  timeEntries?: readonly SessionEntry[];
}

/** Одна змінена сесія: до правки і що з неї лишилось (0 — видалена, 2 — поділена). */
export interface SessionChange {
  kind: SessionSourceKind;
  sourceId: string;
  before: SessionEntry;
  after: SessionEntry[];
}

export type SessionEditError = 'invalid' | 'order' | 'future';

/** Межі сесії, мс; null — запис битий або відкритий без тривалості. */
export function sessionBounds(entry: SessionEntry): { start: number; end: number } | null {
  const start = Date.parse(entry?.startedAt ?? '');
  if (!Number.isFinite(start)) return null;
  const end = entry.endedAt ? Date.parse(entry.endedAt) : start + Math.max(0, Number(entry.duration) || 0) * 1000;
  if (!Number.isFinite(end) || end <= start) return null;
  return { start, end };
}

function piece(id: string, start: number, end: number): SessionEntry {
  return {
    id,
    startedAt: new Date(start).toISOString(),
    endedAt: new Date(end).toISOString(),
    duration: Math.floor((end - start) / 1000),
  };
}

/** Перевірка меж правки: кінець пізніше за початок і не в майбутньому. */
export function validateSessionEdit(start: number, end: number, now: number): SessionEditError | null {
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 'invalid';
  if (end <= start) return 'order';
  if (end > now) return 'future';
  return null;
}

export type EditResult =
  | { ok: true; change: SessionChange | null }
  | { ok: false; error: SessionEditError | 'missing' };

/**
 * Нові межі однієї сесії. `change: null` — межі ті самі (no-op, писати нічого).
 */
export function editSession(
  source: SessionSource,
  entryId: string,
  start: number,
  end: number,
  now: number,
): EditResult {
  const before = (source.timeEntries ?? []).find(e => e?.id === entryId);
  if (!before) return { ok: false, error: 'missing' };
  const error = validateSessionEdit(start, end, now);
  if (error) return { ok: false, error };
  const bounds = sessionBounds(before);
  const next = piece(before.id, start, end);
  if (bounds && bounds.start === start && bounds.end === end && before.endedAt && before.duration === next.duration) {
    return { ok: true, change: null };
  }
  return { ok: true, change: { kind: source.kind, sourceId: source.id, before, after: [next] } };
}

export function deleteSession(source: SessionSource, entryId: string): SessionChange | null {
  const before = (source.timeEntries ?? []).find(e => e?.id === entryId);
  if (!before) return null;
  return { kind: source.kind, sourceId: source.id, before, after: [] };
}

export interface ClearRangeSummary {
  changes: SessionChange[];
  /** Скільки сесій зачеплено. */
  sessions: number;
  /** Скільки секунд прибрано (сума по сесіях). */
  removedSeconds: number;
}

/** Id другої половини поділеної сесії. */
export function splitEntryId(entryId: string, to: number): string {
  return `${entryId}~${to.toString(36)}`;
}

/** Що лишиться від сесії після вирізання [from, to); null — сесію не зачеплено. */
export function cutSession(entry: SessionEntry, from: number, to: number): SessionEntry[] | null {
  const b = sessionBounds(entry);
  if (!b || to <= from) return null;
  if (b.end <= from || b.start >= to) return null;
  const out: SessionEntry[] = [];
  if (b.start < from && from - b.start >= 1000) out.push(piece(entry.id, b.start, from));
  if (b.end > to && b.end - to >= 1000) {
    out.push(piece(out.length ? splitEntryId(entry.id, to) : entry.id, to, b.end));
  }
  return out;
}

/** «Очистити проміжок» [from, to) по всіх джерелах — лише ЗАВЕРШЕНІ сесії. */
export function clearRange(sources: readonly SessionSource[], from: number, to: number): ClearRangeSummary {
  const changes: SessionChange[] = [];
  let removed = 0;
  for (const source of sources) {
    for (const entry of source.timeEntries ?? []) {
      if (!entry?.id) continue;
      const after = cutSession(entry, from, to);
      if (!after) continue;
      const b = sessionBounds(entry)!;
      const kept = after.reduce((s, e) => s + e.duration, 0);
      removed += Math.max(0, Math.floor((b.end - b.start) / 1000) - kept);
      changes.push({ kind: source.kind, sourceId: source.id, before: entry, after });
    }
  }
  return { changes, sessions: changes.length, removedSeconds: removed };
}

/**
 * Застосувати зміни до масиву сесій ОДНОГО джерела (за id сесії).
 * Повертає той самий масив, коли нічого не зачеплено.
 */
export function applyToEntries<T extends SessionEntry>(
  entries: readonly T[] | undefined,
  changes: readonly SessionChange[],
): T[] | undefined {
  if (!entries || !changes.length) return entries as T[] | undefined;
  const byId = new Map(changes.map(c => [c.before.id, c]));
  let touched = false;
  const out: T[] = [];
  for (const entry of entries) {
    const change = entry?.id ? byId.get(entry.id) : undefined;
    if (!change) { out.push(entry); continue; }
    touched = true;
    for (const p of change.after) out.push({ ...entry, ...p });
  }
  return touched ? out : (entries as T[]);
}

// ─── Дзеркала в time_entries ─────────────────────────────────────────────────

export interface MirrorRecord {
  id: string;
  task?: string;
  taskId?: string;
  meetingId?: string;
  projectId?: string;
  duration?: number;
  date?: string;
  startedAt?: string;
  endedAt?: string;
}

/** id дзеркала для нового шматка сесії наради (міграція нарад не переносить). */
export function meetingMirrorId(meetingId: string, sessionId: string): string {
  return `meeting-session:${meetingId}:${sessionId}`;
}

/**
 * Чи описує запис реєстру саме цю сесію.
 *
 * Дзеркало зупинки таймера має випадковий id (`timer_…`) і не знає id сесії,
 * тож, крім id (`task-session:<task>:<session>`, id сесії `wa-…`), звіряємо
 * природний ключ — той самий, що відсікає дублі в міграції (`sessionKeys`):
 * задача (за id або назвою) + кінець + тривалість. Плюс точний збіг
 * «початок + кінець» для того самого власника.
 */
export function mirrorMatches(record: MirrorRecord, change: SessionChange, title: string): boolean {
  if (!record?.id) return false;
  const { before, sourceId, kind } = change;
  if (kind === 'task' && record.id === migratedEntryId(sourceId, before.id)) return true;
  if (kind === 'meeting' && record.id === meetingMirrorId(sourceId, before.id)) return true;
  if (record.id === before.id) return true;
  // Запис чужої задачі не чіпаємо, навіть якщо час збігся.
  if (record.taskId && (kind === 'meeting' || record.taskId !== sourceId)) return false;
  if (record.meetingId && (kind === 'task' || record.meetingId !== sourceId)) return false;
  const b = sessionBounds(before);
  if (!b) return false;
  const recStart = Date.parse(record.startedAt ?? '');
  const recEnd = Date.parse(record.endedAt ?? record.date ?? '');
  // Точний збіг меж (до мілісекунди) — та сама сесія, навіть якщо задачу чи
  // нараду після цього перейменували (дзеркало зберігає стару назву).
  if (recStart === b.start && recEnd === b.end) return true;
  if (kind === 'meeting') return false;
  const keys = sessionKeys({
    task: title,
    taskId: sourceId,
    duration: Math.floor((b.end - b.start) / 1000),
    endedAt: new Date(b.end).toISOString(),
  });
  // Ключ за тривалістю з самої сесії (stop пише ту саму duration).
  const keys2 = sessionKeys({ task: title, taskId: sourceId, duration: before.duration, endedAt: new Date(b.end).toISOString() });
  const recordKeys = sessionKeys(record);
  return recordKeys.some(k => keys.includes(k) || keys2.includes(k));
}

/**
 * Підтягнути реєстр `time_entries` до змінених сесій:
 *  • видалена сесія — її дзеркала прибираються (updateSynced ставить DELETE);
 *  • змінена/обрізана — перше дзеркало отримує нові межі, дублікати зникають;
 *  • поділена — для другої половини зʼявляється дзеркало з похідним id.
 * Сесія задачі без дзеркала отримує його (`task-session:` — той самий id, що
 * дала б міграція). Повертає той самий масив, коли нічого не змінилось.
 */
export function reconcileMirrors<T extends MirrorRecord>(
  records: readonly T[],
  changes: readonly SessionChange[],
  titles: ReadonlyMap<string, { title: string; projectId?: string }>,
): T[] {
  if (!changes.length) return records as T[];
  let out: T[] = [...records];
  let touched = false;
  for (const change of changes) {
    const meta = titles.get(`${change.kind}:${change.sourceId}`) ?? { title: '' };
    const matched = out.filter(r => mirrorMatches(r, change, meta.title));
    const matchedIds = new Set(matched.map(r => r.id));
    const isMatched = (r: T) => !!r && matchedIds.has(r.id);
    const base: MirrorRecord = matched[0] ?? {
      id: '',
      task: meta.title || 'Без назви',
      ...(change.kind === 'task' ? { taskId: change.sourceId } : {}),
      ...(meta.projectId ? { projectId: meta.projectId } : {}),
    };
    // Без дзеркала в нараді нічого не створюємо: міграція нарад не переносить,
    // і такий час на екранах «Час» не показувався й до правки.
    if (!matched.length && change.kind === 'meeting') continue;
    const replacement: T[] = change.after.map((p, i) => {
      const id = i === 0 && matched[0]
        ? matched[0].id
        : change.kind === 'task' ? migratedEntryId(change.sourceId, p.id) : meetingMirrorId(change.sourceId, p.id);
      return {
        ...base,
        id,
        startedAt: p.startedAt,
        endedAt: p.endedAt,
        date: p.endedAt,
        duration: p.duration,
      } as T;
    });
    if (!matched.length && !replacement.length) continue;
    touched = true;
    const firstIndex = out.findIndex(isMatched);
    const rest = out.filter(r => !isMatched(r) && !(r && replacement.some(n => n.id === r.id)));
    const at = firstIndex < 0 ? 0 : Math.min(firstIndex, rest.length);
    out = [...rest.slice(0, at), ...replacement, ...rest.slice(at)];
  }
  return touched ? out : (records as T[]);
}

/** Межі доби `day` (локальний час), мс. */
export function dayBounds(day: Date): { start: number; end: number } {
  const start = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
  const end = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1).getTime();
  return { start, end };
}

/** Хвилини доби (0…1440) → мс тієї доби (з урахуванням переходу на літній час). */
export function dayMinuteToMs(day: Date, minute: number): number {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minute).getTime();
}
