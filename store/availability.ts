/**
 * store/availability.ts — REST «Моя доступність» (B37, s4-api-contract.md §7):
 * власна ємність (`/me/capacity/`) і відсутності (`/me/absences/`).
 *
 * Без кешу й без синку: редагує лише сама людина (B37-R8), екран завжди
 * читає мережу. Помилки (`ApiError`/`OfflineError`) летять до екрана.
 */
import { apiFetch } from './api';
import { DEFAULT_WORKDAYS } from '@/utils/availability';

export interface MyCapacity {
  weeklyMinutes: number | null;
  workdays: number[];
  timezone: string;
}

export interface Absence {
  id: string;
  startDate: string;
  endDate: string;
  note: string;
}

export async function getMyCapacity(): Promise<MyCapacity> {
  const r = await apiFetch<Partial<MyCapacity> | undefined>('/me/capacity/');
  return {
    weeklyMinutes: typeof r?.weeklyMinutes === 'number' ? r.weeklyMinutes : null,
    workdays: Array.isArray(r?.workdays) && r.workdays.length ? r.workdays : DEFAULT_WORKDAYS,
    timezone: typeof r?.timezone === 'string' ? r.timezone : '',
  };
}

export async function putMyCapacity(weeklyMinutes: number, workdays: number[]): Promise<void> {
  await apiFetch('/me/capacity/', { method: 'PUT', body: { weeklyMinutes, workdays } });
}

export async function listMyAbsences(range?: { from?: string; to?: string }): Promise<Absence[]> {
  const q = new URLSearchParams();
  if (range?.from) q.set('from', range.from);
  if (range?.to) q.set('to', range.to);
  const qs = q.toString();
  const r = await apiFetch<{ results?: Absence[] } | undefined>(`/me/absences/${qs ? `?${qs}` : ''}`);
  return Array.isArray(r?.results)
    ? r.results.map(a => ({ id: String(a.id), startDate: a.startDate, endDate: a.endDate, note: typeof a.note === 'string' ? a.note : '' }))
    : [];
}

export async function addMyAbsence(startDate: string, endDate: string, note?: string): Promise<void> {
  const body: Record<string, string> = { startDate, endDate };
  if (note?.trim()) body.note = note.trim().slice(0, 200);
  await apiFetch('/me/absences/', { method: 'POST', body });
}

export async function deleteMyAbsence(id: string): Promise<void> {
  await apiFetch(`/me/absences/${encodeURIComponent(id)}/`, { method: 'DELETE' });
}
