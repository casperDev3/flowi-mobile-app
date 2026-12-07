/**
 * __tests__/day-activity-edit.test.ts — правка «Активності дня»
 * (utils/dayActivityEdit.ts): змінити/видалити сесію, «Очистити проміжок»,
 * і інваріант «міграція після правки нічого не додає» (інакше час
 * воскресає на наступному старті).
 */
import {
  applyToEntries,
  clearRange,
  cutSession,
  deleteSession,
  editSession,
  reconcileMirrors,
  splitEntryId,
  validateSessionEdit,
  type SessionChange,
  type SessionEntry,
  type SessionSource,
} from '@/utils/dayActivityEdit';
import { pickActivityBlock } from '@/utils/dayActivity';
import { migratedEntryId, migrateTaskSessions } from '@/utils/timeMigration';
import type { TimeRecord } from '@/utils/timeEntries';

const at = (d: number, h: number, m = 0) => new Date(2026, 10, d, h, m).getTime();
const iso = (ms: number) => new Date(ms).toISOString();
const entry = (id: string, start: number, end: number): SessionEntry => ({
  id, startedAt: iso(start), endedAt: iso(end), duration: Math.floor((end - start) / 1000),
});
const NOW = at(26, 12);

// Забутий на ніч таймер 2026-11-25 21:08 → 2026-11-26 07:47.
const night = entry('task:t1-abc', at(25, 21, 8), at(26, 7, 47));
const task = (entries: SessionEntry[]): SessionSource => ({ kind: 'task', id: 't1', title: 'Звіт', timeEntries: entries });

describe('validateSessionEdit', () => {
  it('rejects end before start, future end and NaN', () => {
    expect(validateSessionEdit(at(26, 9), at(26, 8), NOW)).toBe('order');
    expect(validateSessionEdit(at(26, 9), at(26, 9), NOW)).toBe('order');
    expect(validateSessionEdit(at(26, 9), at(26, 13), NOW)).toBe('future');
    expect(validateSessionEdit(NaN, at(26, 9), NOW)).toBe('invalid');
    expect(validateSessionEdit(at(26, 9), at(26, 10), NOW)).toBeNull();
  });
});

describe('editSession', () => {
  it('rewrites bounds and duration of a cross-midnight session', () => {
    const r = editSession(task([night]), night.id, at(25, 21, 8), at(25, 23, 30), NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.change!.after).toEqual([entry(night.id, at(25, 21, 8), at(25, 23, 30))]);
    expect(r.change!.after[0].duration).toBe(2 * 3600 + 22 * 60);
  });

  it('is a no-op when bounds did not change', () => {
    const r = editSession(task([night]), night.id, at(25, 21, 8), at(26, 7, 47), NOW);
    expect(r).toEqual({ ok: true, change: null });
  });

  it('reports validation errors and missing sessions', () => {
    expect(editSession(task([night]), night.id, at(26, 9), at(26, 13), NOW)).toEqual({ ok: false, error: 'future' });
    expect(editSession(task([night]), 'nope', at(26, 9), at(26, 10), NOW)).toEqual({ ok: false, error: 'missing' });
  });
});

describe('deleteSession', () => {
  it('produces an empty after list', () => {
    const c = deleteSession(task([night]), night.id)!;
    expect(c.after).toEqual([]);
    expect(applyToEntries([night], [c])).toEqual([]);
  });
});

describe('cutSession / clearRange', () => {
  const dayStart = at(26, 0);
  it('trims a session overlapping the left edge (cross-midnight case)', () => {
    expect(cutSession(night, dayStart, at(26, 8))).toEqual([entry(night.id, at(25, 21, 8), dayStart)]);
  });

  it('trims a session overlapping the right edge', () => {
    const e = entry('e', at(26, 7), at(26, 9));
    expect(cutSession(e, dayStart, at(26, 8))).toEqual([entry('e', at(26, 8), at(26, 9))]);
  });

  it('deletes a session fully inside', () => {
    const e = entry('e', at(26, 2), at(26, 3));
    expect(cutSession(e, dayStart, at(26, 8))).toEqual([]);
  });

  it('splits a session spanning the whole interval with a deterministic id', () => {
    const e = entry('e', at(26, 9), at(26, 11));
    const to = at(26, 10, 30);
    expect(cutSession(e, at(26, 10), to)).toEqual([
      entry('e', at(26, 9), at(26, 10)),
      entry(splitEntryId('e', to), to, at(26, 11)),
    ]);
  });

  it('ignores untouched sessions and legacy entries use start + duration', () => {
    const legacy: SessionEntry = { id: 'l', startedAt: iso(at(26, 1)), duration: 3600 };
    expect(cutSession(entry('x', at(26, 9), at(26, 10)), dayStart, at(26, 8))).toBeNull();
    expect(cutSession(legacy, at(26, 1, 30), at(26, 8))).toEqual([entry('l', at(26, 1), at(26, 1, 30))]);
  });

  it('summarises sessions and removed seconds across tasks and meetings', () => {
    const s = clearRange([
      task([night, entry('keep', at(26, 9), at(26, 10))]),
      { kind: 'meeting', id: 'm1', title: 'Стендап', timeEntries: [entry('ms', at(26, 7, 30), at(26, 8, 15))] },
    ], dayStart, at(26, 8));
    expect(s.sessions).toBe(2);
    expect(s.removedSeconds).toBe((7 * 60 + 47) * 60 + 30 * 60);
  });

  it('is a no-op for an empty interval or no overlap', () => {
    expect(clearRange([task([night])], at(26, 9), at(26, 9)).sessions).toBe(0);
    expect(clearRange([task([night])], at(26, 9), at(26, 10)).changes).toEqual([]);
    expect(applyToEntries([night], [])).toEqual([night]);
  });
});

describe('reconcileMirrors + migration invariant', () => {
  const titles = new Map([['task:t1', { title: 'Звіт', projectId: 'p1' }]]);
  // Дзеркало зупинки таймера: випадковий id, без id сесії.
  const timerMirror: TimeRecord = {
    id: 'timer_xyz', task: 'Звіт', taskId: 't1', projectId: 'p1', duration: night.duration,
    date: night.endedAt!, startedAt: night.startedAt, endedAt: night.endedAt, note: 'n',
  };

  function check(change: SessionChange, mirrors: TimeRecord[]) {
    const entries = applyToEntries([night], [change])!;
    const records = reconcileMirrors(mirrors, [change], titles);
    const migrated = migrateTaskSessions([{ id: 't1', title: 'Звіт', projectId: 'p1', timeEntries: entries }], records);
    expect(migrated.added).toBe(0);
    return records;
  }

  it('edit updates the timer mirror in place, keeping its other fields', () => {
    const r = editSession(task([night]), night.id, at(25, 21, 8), at(25, 23), NOW);
    if (!r.ok || !r.change) throw new Error('expected change');
    const records = check(r.change, [timerMirror]);
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({ id: 'timer_xyz', note: 'n', endedAt: iso(at(25, 23)), date: iso(at(25, 23)), duration: 112 * 60 });
  });

  it('delete removes every mirror of the session (migrated copy too)', () => {
    const migratedCopy: TimeRecord = { ...timerMirror, id: migratedEntryId('t1', night.id) };
    const other: TimeRecord = { ...timerMirror, id: 'other', taskId: 't2', task: 'Інше' };
    const records = check(deleteSession(task([night]), night.id)!, [timerMirror, migratedCopy, other]);
    expect(records.map(r => r.id)).toEqual(['other']);
  });

  it('trim and split keep mirrors in step', () => {
    const trim = clearRange([task([night])], at(26, 0), at(26, 8)).changes[0];
    expect(check(trim, [timerMirror])[0].endedAt).toBe(iso(at(26, 0)));

    const split = clearRange([task([night])], at(25, 23), at(26, 1)).changes[0];
    const records = check(split, [timerMirror]);
    expect(records.map(r => r.id)).toEqual(['timer_xyz', migratedEntryId('t1', splitEntryId(night.id, at(26, 1)))]);
    expect(records[1]).toMatchObject({ taskId: 't1', projectId: 'p1', startedAt: iso(at(26, 1)) });
  });

  it('creates a task-session mirror when none existed; meetings without mirrors stay untouched', () => {
    const del = clearRange([task([night])], at(26, 0), at(26, 8)).changes[0];
    expect(check(del, []).map(r => r.id)).toEqual([migratedEntryId('t1', night.id)]);
    const meetingChange: SessionChange = { kind: 'meeting', sourceId: 'm1', before: night, after: [] };
    const none: TimeRecord[] = [];
    expect(reconcileMirrors(none, [meetingChange], titles)).toBe(none);
  });

  it('matches a meeting mirror by exact bounds (even after a rename), never a task mirror', () => {
    const mm: TimeRecord = { id: 'timer_m', task: 'Стендап', duration: night.duration, date: night.endedAt!, startedAt: night.startedAt, endedAt: night.endedAt };
    const change: SessionChange = { kind: 'meeting', sourceId: 'm1', before: night, after: [] };
    expect(reconcileMirrors([mm], [change], new Map([['meeting:m1', { title: 'Стендап' }]]))).toEqual([]);
    expect(reconcileMirrors([mm], [change], new Map([['meeting:m1', { title: 'Нова назва' }]]))).toEqual([]);
    const taskMirror: TimeRecord = { ...mm, id: 'timer_t', taskId: 't9' };
    expect(reconcileMirrors([taskMirror], [change], new Map())).toEqual([taskMirror]);
    // Сесія з іншими межами — не та сама.
    const shifted: TimeRecord = { ...mm, startedAt: iso(at(25, 21, 9)), endedAt: iso(at(26, 7, 48)), date: iso(at(26, 7, 48)) };
    expect(reconcileMirrors([shifted], [change], new Map())).toEqual([shifted]);
  });
});

describe('pickActivityBlock', () => {
  const blocks = [
    { id: 'a', startMin: 600, endMin: 610 },
    { id: 'b', startMin: 615, endMin: 625 },
    { id: 'long', startMin: 500, endMin: 700 },
  ];
  it('prefers the shortest block containing the point, else the nearest within tolerance', () => {
    expect(pickActivityBlock(blocks, 605, 30)?.id).toBe('a');
    expect(pickActivityBlock(blocks, 620, 30)?.id).toBe('b');
    expect(pickActivityBlock(blocks.slice(0, 2), 612, 30)?.id).toBe('a');
    expect(pickActivityBlock(blocks.slice(0, 2), 614, 30)?.id).toBe('b');
    expect(pickActivityBlock(blocks.slice(0, 2), 700, 30)).toBeNull();
  });
});
