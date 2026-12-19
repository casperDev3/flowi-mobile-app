import { HEALTH_ACCENTS, fmtSleep, getHealthColors } from '@/utils/healthTheme';

describe('healthTheme', () => {
  test('fmtSleep форматує години/хвилини', () => {
    expect(fmtSleep(450)).toBe('7г 30хв');
    expect(fmtSleep(480)).toBe('8 год');
    expect(fmtSleep(45)).toBe('45 хв');
  });

  test('getHealthColors відрізняє dark/light і має всі ключі', () => {
    const dark = getHealthColors(true);
    const light = getHealthColors(false);
    // Один canvas на вебі й мобільному (app/fluent.css, 2026-12-19).
    expect(dark.bg1).toBe('#1A1A1D');
    expect(light.bg1).toBe('#F4F4F6');
    for (const k of ['bg1', 'bg2', 'border', 'text', 'sub', 'dim', 'sheet', 'track', 'card'] as const) {
      expect(typeof dark[k]).toBe('string');
      expect(typeof light[k]).toBe('string');
    }
  });

  test('акценти визначені', () => {
    expect(HEALTH_ACCENTS.water).toBe('#10B981');
    expect(HEALTH_ACCENTS.prevention).toBeDefined();
  });
});
