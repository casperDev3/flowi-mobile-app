/**
 * Утиліти правок верстки (аудит 2026-12-22): доріжки паралельних сесій
 * «Активності дня», журнал відхилених змін проєкту, дроби мовою інтерфейсу.
 */
import { layoutActivityLanes } from '@/utils/dayActivity';
import { mergeRejectedDrafts, summarizeRejected, type RejectedDraftRow } from '@/utils/teamRejected';
import { formatDecimal, formatKcal, formatSteps, formatWater } from '@/utils/uiLang';

describe('layoutActivityLanes', () => {
  const b = (id: string, startMin: number, endMin: number) => ({ id, startMin, endMin });

  it('окремі в часі блоки — одна колонка на всю ширину', () => {
    const lanes = layoutActivityLanes([b('a', 60, 120), b('b', 120, 180)]);
    expect(lanes.get('a')).toEqual({ col: 0, cols: 1 });
    expect(lanes.get('b')).toEqual({ col: 0, cols: 1 });
  });

  it('чотири паралельні таймери — чотири колонки', () => {
    const lanes = layoutActivityLanes([b('a', 600, 700), b('b', 610, 700), b('c', 620, 700), b('d', 630, 700)]);
    expect([...lanes.values()].map(l => l.col).sort()).toEqual([0, 1, 2, 3]);
    expect([...lanes.values()].every(l => l.cols === 4)).toBe(true);
  });

  it('звільнена колонка перевикористовується в тому самому кластері', () => {
    const lanes = layoutActivityLanes([b('a', 0, 100), b('b', 10, 30), b('c', 40, 60)]);
    expect(lanes.get('a')).toEqual({ col: 0, cols: 2 });
    expect(lanes.get('b')).toEqual({ col: 1, cols: 2 });
    expect(lanes.get('c')).toEqual({ col: 1, cols: 2 });
  });
});

describe('team_rejected_drafts', () => {
  const row = (local_id: string, title: string, detail?: string, projectId = 'p1'): RejectedDraftRow & { projectId: string } => ({
    projectId,
    rejection: { local_id, collection: 'tasks', reason: 'author_mismatch', detail },
    mutation: { collection: 'tasks', local_id, data: { title } },
  });

  it('повторне відхилення того ж запису не дублюється, свіже — в кінці', () => {
    const merged = mergeRejectedDrafts([row('t1', 'A'), row('t2', 'B')], [row('t1', 'A2')]);
    expect(merged.map(r => r.mutation?.data?.title)).toEqual(['B', 'A2']);
  });

  it('той самий local_id у різних проєктах — різні рядки', () => {
    expect(mergeRejectedDrafts([row('t1', 'A', undefined, 'p1')], [row('t1', 'A', undefined, 'p2')])).toHaveLength(2);
  });

  it('стеля журналу лишає найсвіжіші', () => {
    const many = Array.from({ length: 5 }, (_, i) => row(`t${i}`, `T${i}`));
    expect(mergeRejectedDrafts([], many, 3).map(r => r.mutation?.local_id)).toEqual(['t2', 't3', 't4']);
  });

  it('39 повторів трьох задач → одна причина з трьома назвами', () => {
    const rows = Array.from({ length: 39 }, (_, i) => row(`t${i % 3}`, `Task ${i % 3}`, 'Немає прав на цю дію в проєкті.'));
    const groups = summarizeRejected(rows);
    expect(groups).toHaveLength(1);
    expect(groups[0].detail).toBe('Немає прав на цю дію в проєкті.');
    expect(groups[0].titles.sort()).toEqual(['Task 0', 'Task 1', 'Task 2']);
  });
});

describe('одиниці здоровʼя (uk)', () => {
  it('кома замість крапки, ціле — без «,0»', () => {
    expect(formatDecimal(78.4, 'uk')).toBe('78,4');
    expect(formatDecimal(78.4, 'en')).toBe('78.4');
    expect(formatDecimal(2, 'uk')).toBe('2');
  });
  it('одиниці — через пробіл', () => {
    expect(formatKcal(0, 'uk')).toBe('0 ккал');
    expect(formatWater(0, 'uk')).toBe('0 мл');
    expect(formatWater(1500, 'uk')).toBe('1,5 л');
    expect(formatSteps(7800, 'uk')).toBe('7,8 тис.');
    expect(formatSteps(7800, 'en')).toBe('7.8k');
  });
});
