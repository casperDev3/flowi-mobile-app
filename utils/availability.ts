/**
 * utils/availability.ts — форма й форматування доступності людини (B37,
 * s4-api-contract.md §7, s4-b37-capacity.md §3–4, §8).
 *
 * Клієнт НІЧОГО не перераховує: `status`, `overloadMinutes`, `committedMinutes`
 * беруться з сервера як є (інваріант паритету §5 — одна функція на сервері).
 * Усе, що поза контекстом глядача, — одне число `elsewhereMinutes`; жодної
 * розбивки («інші проєкти» / «особисте») клієнт не показує й не виводить.
 * Блок `self` (лише сама людина) тут свідомо не використовується.
 */

export type AvailabilityStatus = 'ok' | 'near' | 'over' | 'unknown';

/** Обʼєкт `availability` у рядку `/projects/{id}/workload/` (без `userId`). */
export interface Availability {
  weekStart: string;
  capacityMinutes: number | null;
  absentDays: number;
  availableMinutes: number | null;
  committedMinutes: number;
  overloadMinutes: number;
  status: AvailabilityStatus;
  unestimatedCount: number;
  context: { plannedMinutes: number; unestimatedCount: number };
  elsewhereMinutes: number;
}

const STATUSES: readonly AvailabilityStatus[] = ['ok', 'near', 'over', 'unknown'];

function int(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0;
}

function intOrNull(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : null;
}

/** Старий сервер поля не віддає → `null` (рядок показується без блоку доступності). */
export function normalizeAvailability(raw: unknown): Availability | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const ctx = (r.context && typeof r.context === 'object' ? r.context : {}) as Record<string, unknown>;
  const status = STATUSES.includes(r.status as AvailabilityStatus) ? (r.status as AvailabilityStatus) : 'unknown';
  return {
    weekStart: typeof r.weekStart === 'string' ? r.weekStart : '',
    capacityMinutes: intOrNull(r.capacityMinutes),
    absentDays: int(r.absentDays),
    availableMinutes: intOrNull(r.availableMinutes),
    committedMinutes: int(r.committedMinutes),
    overloadMinutes: int(r.overloadMinutes),
    status,
    unestimatedCount: int(r.unestimatedCount),
    context: { plannedMinutes: int(ctx.plannedMinutes), unestimatedCount: int(ctx.unestimatedCount) },
    elsewhereMinutes: int(r.elsewhereMinutes),
  };
}

/** «2400» → «40 год», «90» → «1,5 год» (uk) / «1.5 h» (en) — через шаблон `{n}`. */
export function formatHours(minutes: number, hoursTemplate: string, decimalSep = ','): string {
  const h = Math.round((minutes / 60) * 10) / 10;
  const text = Number.isInteger(h) ? String(h) : String(h).replace('.', decimalSep);
  return hoursTemplate.replace('{n}', text);
}

export interface AvailabilityStrings {
  /** «{n} год» */
  hours: string;
  decimalSep: string;
  statusOk: string;
  /** «Майже повне навантаження» */
  statusNear: string;
  /** «Перевантаження: +{value}» */
  statusOver: string;
  /** «Доступність не вказана» */
  statusUnknown: string;
  /** «Ємність: {value}» */
  capacity: string;
  /** «Доступно: {value}» */
  available: string;
  /** «Зобовʼязання: {value}» */
  committed: string;
  /** «У цьому проєкті: {value}» */
  planned: string;
  /** «Зайнятість поза цим проєктом: {value}» */
  elsewhere: string;
  /** «Відсутність: {n} дн.» */
  absent: string;
  /** «Без оцінки: {n}» */
  unestimated: string;
}

export interface AvailabilityView {
  status: AvailabilityStatus;
  tone: 'success' | 'warning' | 'danger' | 'neutral';
  statusLabel: string;
  lines: string[];
}

/** Готові рядки для картки навантаження; без жодних обчислень статусу. */
export function formatAvailability(a: Availability, s: AvailabilityStrings): AvailabilityView {
  const h = (m: number) => formatHours(m, s.hours, s.decimalSep);
  const statusLabel = a.status === 'over'
    ? s.statusOver.replace('{value}', h(a.overloadMinutes))
    : a.status === 'near' ? s.statusNear
    : a.status === 'ok' ? s.statusOk
    : s.statusUnknown;
  const tone: AvailabilityView['tone'] = a.status === 'over' ? 'danger' : a.status === 'near' ? 'warning' : a.status === 'ok' ? 'success' : 'neutral';
  const lines: string[] = [];
  if (a.capacityMinutes !== null) lines.push(s.capacity.replace('{value}', h(a.capacityMinutes)));
  if (a.availableMinutes !== null) lines.push(s.available.replace('{value}', h(a.availableMinutes)));
  lines.push(s.committed.replace('{value}', h(a.committedMinutes)));
  lines.push(s.planned.replace('{value}', h(a.context.plannedMinutes)));
  // Одне непрозоре число — без розбивки (§4 приватність).
  lines.push(s.elsewhere.replace('{value}', h(a.elsewhereMinutes)));
  if (a.absentDays > 0) lines.push(s.absent.replace('{n}', String(a.absentDays)));
  if (a.unestimatedCount > 0) lines.push(s.unestimated.replace('{n}', String(a.unestimatedCount)));
  return { status: a.status, tone, statusLabel, lines };
}

// ─── Власна ємність і відсутності (§7 /me/capacity/, /me/absences/) ─────────

export const MAX_WEEKLY_MINUTES = 10080;
export const MAX_ABSENCE_DAYS = 366;
/** ISO-дні тижня: 1 = понеділок … 7 = неділя (не JS getDay). */
export const ISO_WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const;
export const DEFAULT_WORKDAYS = [1, 2, 3, 4, 5];

/** Поле «годин на тиждень» → хвилини; `null` — невалідне значення. */
export function hoursInputToMinutes(input: string): number | null {
  const t = input.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(t)) return null;
  const minutes = Math.round(Number(t) * 60);
  return minutes >= 0 && minutes <= MAX_WEEKLY_MINUTES ? minutes : null;
}

export function isValidWorkdays(days: readonly number[]): boolean {
  return days.length > 0 && days.every(d => Number.isInteger(d) && d >= 1 && d <= 7) && new Set(days).size === days.length;
}

export function normalizeWorkdays(days: readonly number[]): number[] {
  return [...new Set(days)].filter(d => d >= 1 && d <= 7).sort((a, b) => a - b);
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseDateKey(key: string): number | null {
  const m = DATE_RE.exec(key.trim());
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
  return t;
}

/** Діапазон відсутності: обидві дати YYYY-MM-DD, кінець ≥ початок, ≤ 366 днів (включно). */
export function absenceRangeProblem(startDate: string, endDate: string): 'invalid_date' | 'invalid_range' | null {
  const a = parseDateKey(startDate), b = parseDateKey(endDate);
  if (a === null || b === null) return 'invalid_date';
  if (b < a) return 'invalid_range';
  const days = Math.round((b - a) / 86_400_000) + 1;
  return days > MAX_ABSENCE_DAYS ? 'invalid_range' : null;
}

/** Рядки `AvailabilityStrings` з перекладів (`tr.avail*`). */
export function availabilityStrings(tr: {
  twHoursShort: string; availDecimalSep: string; availStatusOk: string; availStatusNear: string; availStatusOver: string;
  availStatusUnknown: string; availCapacity: string; availAvailable: string; availCommitted: string; availPlanned: string;
  availElsewhere: string; availAbsent: string; availUnestimated: string;
}): AvailabilityStrings {
  return {
    hours: tr.twHoursShort, decimalSep: tr.availDecimalSep,
    statusOk: tr.availStatusOk, statusNear: tr.availStatusNear, statusOver: tr.availStatusOver, statusUnknown: tr.availStatusUnknown,
    capacity: tr.availCapacity, available: tr.availAvailable, committed: tr.availCommitted, planned: tr.availPlanned,
    elsewhere: tr.availElsewhere, absent: tr.availAbsent, unestimated: tr.availUnestimated,
  };
}
