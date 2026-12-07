/**
 * B37 — форматування доступності (utils/availability.ts): клієнт не
 * перераховує статус, а «поза цим проєктом» — одне непрозоре число.
 */
import { allTranslations } from '@/store/translations';
import {
  absenceRangeProblem,
  availabilityStrings,
  formatAvailability,
  formatHours,
  hoursInputToMinutes,
  isValidWorkdays,
  normalizeAvailability,
} from '@/utils/availability';

const uk = availabilityStrings(allTranslations.uk);
const en = availabilityStrings(allTranslations.en);

const sample = {
  weekStart: '2026-12-07',
  capacityMinutes: 2400,
  absentDays: 1,
  availableMinutes: 1920,
  committedMinutes: 2100,
  overloadMinutes: 180,
  status: 'over',
  unestimatedCount: 2,
  context: { plannedMinutes: 900, unestimatedCount: 1 },
  elsewhereMinutes: 1200,
};

describe('formatAvailability', () => {
  test('over: перевантаження з сервера, без перерахунку; одне число поза проєктом', () => {
    const view = formatAvailability(normalizeAvailability(sample)!, uk);
    expect(view.tone).toBe('danger');
    expect(view.statusLabel).toBe('Перевантаження: +3 год');
    expect(view.lines).toEqual([
      'Ємність: 40 год',
      'Доступно цього тижня: 32 год',
      'Зобовʼязання: 35 год',
      'У цьому проєкті: 15 год',
      'Зайнятість поза цим проєктом: 20 год',
      'Відсутність: 1 дн.',
      'Без оцінки: 2',
    ]);
    // Жодної розбивки «інші проєкти / особисте».
    expect(view.lines.join(' ')).not.toMatch(/особист|private|інш(і|их) проєкт/i);
  });

  test('статус береться як є, навіть якщо числа «суперечать»', () => {
    const view = formatAvailability(normalizeAvailability({ ...sample, status: 'ok', overloadMinutes: 0 })!, en);
    expect(view.statusLabel).toBe('Within availability');
    expect(view.tone).toBe('success');
  });

  test('near / unknown; null-ємність не показує рядків ємності', () => {
    expect(formatAvailability(normalizeAvailability({ ...sample, status: 'near' })!, uk).statusLabel).toBe('Майже повне навантаження');
    const unknown = formatAvailability(normalizeAvailability({ ...sample, status: 'unknown', capacityMinutes: null, availableMinutes: null, overloadMinutes: 0, absentDays: 0, unestimatedCount: 0 })!, uk);
    expect(unknown.statusLabel).toBe('Доступність не вказана');
    expect(unknown.tone).toBe('neutral');
    expect(unknown.lines).toEqual(['Зобовʼязання: 35 год', 'У цьому проєкті: 15 год', 'Зайнятість поза цим проєктом: 20 год']);
  });

  test('блок self ігнорується; невідомий статус → unknown; старий сервер → null', () => {
    const a = normalizeAvailability({ ...sample, status: 'weird', self: { privateBusyMinutes: 600, projectMinutes: 1500 } })!;
    expect(a.status).toBe('unknown');
    expect(a).not.toHaveProperty('self');
    expect(normalizeAvailability(undefined)).toBeNull();
  });

  test('дробові години з локальним роздільником', () => {
    expect(formatHours(90, uk.hours, uk.decimalSep)).toBe('1,5 год');
    expect(formatHours(90, en.hours, en.decimalSep)).toBe('1.5 h');
  });
});

describe('валідація власної ємності й відсутностей', () => {
  test('години → хвилини в межах 0..10080', () => {
    expect(hoursInputToMinutes('40')).toBe(2400);
    expect(hoursInputToMinutes('7,5')).toBe(450);
    expect(hoursInputToMinutes('168')).toBe(10080);
    expect(hoursInputToMinutes('169')).toBeNull();
    expect(hoursInputToMinutes('-1')).toBeNull();
    expect(hoursInputToMinutes('')).toBeNull();
  });

  test('робочі дні — ISO 1..7, непорожні', () => {
    expect(isValidWorkdays([1, 2, 3, 4, 5])).toBe(true);
    expect(isValidWorkdays([])).toBe(false);
    expect(isValidWorkdays([0, 1])).toBe(false);
    expect(isValidWorkdays([8])).toBe(false);
  });

  test('діапазон відсутності', () => {
    expect(absenceRangeProblem('2026-12-07', '2026-12-07')).toBeNull();
    expect(absenceRangeProblem('2026-12-08', '2026-12-07')).toBe('invalid_range');
    expect(absenceRangeProblem('2026-01-01', '2027-01-01')).toBeNull(); // рівно 366 днів включно
    expect(absenceRangeProblem('2026-01-01', '2027-01-02')).toBe('invalid_range'); // 367
    expect(absenceRangeProblem('2026-01-01', '2026-12-31')).toBeNull();
    expect(absenceRangeProblem('2026-02-30', '2026-03-01')).toBe('invalid_date');
  });
});
