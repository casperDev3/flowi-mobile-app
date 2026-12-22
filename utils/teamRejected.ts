/**
 * utils/teamRejected.ts — журнал відхилених сервером змін проєкту
 * (`team_rejected_drafts`) і його зведення для «Огляду» проєкту.
 *
 * Раніше кожен синк ДОПИСУВАВ відхилення в кінець масиву: та сама задача,
 * яку сервер відхиляв на кожному обміні, давала десятки однакових рядків
 * «Зміну не застосовано: …» без картки й без способу їх прибрати (аудит
 * верстки 2026-12-22: 39 повторів на трьох задачах). Тепер один рядок на
 * запис (проєкт + колекція + local_id, свіжіший перемагає) і стеля журналу.
 */

export interface RejectedDraftRow {
  projectId?: string;
  rejection?: { local_id?: string; collection?: string; reason?: string; detail?: string };
  mutation?: { collection?: string; local_id?: string; data?: Record<string, unknown> };
}

/** Скільки останніх відхилень тримати всього (на всі проєкти). */
export const REJECTED_DRAFTS_CAP = 100;

function rowKey(row: RejectedDraftRow): string {
  const collection = row.mutation?.collection ?? row.rejection?.collection ?? '';
  const localId = row.mutation?.local_id ?? row.rejection?.local_id ?? '';
  return `${row.projectId ?? ''}\u0000${collection}\u0000${localId}`;
}

/** Злиття журналу з новими відхиленнями: без дублів одного запису, свіжі — в кінці. */
export function mergeRejectedDrafts<T extends RejectedDraftRow>(
  previous: readonly T[],
  next: readonly T[],
  cap = REJECTED_DRAFTS_CAP,
): T[] {
  const byKey = new Map<string, T>();
  for (const row of [...previous, ...next]) {
    const key = rowKey(row);
    byKey.delete(key); // нове входження переїжджає в кінець
    byKey.set(key, row);
  }
  const rows = [...byKey.values()];
  return rows.length > cap ? rows.slice(rows.length - cap) : rows;
}

export interface RejectedSummaryGroup {
  /** Пояснення сервера (detail) або null — тоді підпис-заглушка. */
  detail: string | null;
  /** Назви записів, унікальні, у порядку появи. */
  titles: string[];
}

function rowTitle(row: RejectedDraftRow): string {
  const data = row.mutation?.data ?? {};
  const raw = data.title ?? data.body ?? data.resultSummary ?? '';
  return String(raw).trim();
}

/** Відхилення одного проєкту, згруповані за причиною (без дублів записів). */
export function summarizeRejected(rows: readonly RejectedDraftRow[]): RejectedSummaryGroup[] {
  const unique = mergeRejectedDrafts(rows, [], Number.MAX_SAFE_INTEGER);
  const groups = new Map<string, RejectedSummaryGroup>();
  for (const row of unique) {
    const detail = row.rejection?.detail?.trim() || null;
    const key = detail ?? '';
    let group = groups.get(key);
    if (!group) { group = { detail, titles: [] }; groups.set(key, group); }
    const title = rowTitle(row);
    if (title && !group.titles.includes(title)) group.titles.push(title);
  }
  return [...groups.values()];
}
