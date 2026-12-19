/**
 * RC1 (2026-11-22): темна тема — нейтрально-сіра, суцільні поверхні, AA-текст.
 * 2026-12-19: шкала — паритет із вебом app/fluent.css (Fluent 2): вищий шар
 * світліший, canvas < card < subtle < elevated < fill < fillHover.
 */
import { darkControlBorder, darkScale, finColors, financeDark, glass, overlay, theme } from '@/constants/theme';

function lum(hex: string): number {
  const h = hex.replace('#', '');
  const c = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a: string, b: string): number {
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// Поверхні під текстом. fillHover — лише стан натискання (див. окремий тест).
const SURFACES = {
  canvas: darkScale.canvas, card: darkScale.card, subtle: darkScale.subtle,
  elevated: darkScale.elevated, fill: darkScale.fill, hover: darkScale.hover,
};

describe('темна тема RC1', () => {
  test('кожен текстовий токен ≥ 4.5:1 на кожній поверхні', () => {
    const d = theme.dark;
    for (const [name, fg] of Object.entries({ primary: d.text.primary, secondary: d.text.secondary, muted: d.text.muted })) {
      for (const [sName, bg] of Object.entries(SURFACES)) {
        expect([name, sName, contrast(fg, bg) >= 4.5]).toEqual([name, sName, true]);
      }
    }
  });

  test('вищий шар — світліший: canvas < card < subtle < elevated < fill < fillHover', () => {
    const lstar = (hex: string) => { const y = lum(hex); return y <= 216 / 24389 ? (y * 24389) / 27 : 116 * Math.cbrt(y) - 16; };
    const steps = [darkScale.canvas, darkScale.card, darkScale.subtle, darkScale.elevated, darkScale.fill, darkScale.fillHover].map(lstar);
    for (let i = 1; i < steps.length; i++) expect(steps[i]).toBeGreaterThan(steps[i - 1]);
    // Головні кроки canvas → card → subtle помітні (≥ 3.5 L*).
    expect(steps[1] - steps[0]).toBeGreaterThanOrEqual(3.5);
    expect(steps[2] - steps[1]).toBeGreaterThanOrEqual(3.5);
    expect(lstar(darkScale.borderStrong)).toBeGreaterThan(lstar(darkScale.border));
    expect(contrast(darkScale.border, darkScale.canvas)).toBeGreaterThanOrEqual(1.35);
  });

  test('паритет із вебом app/fluent.css (2026-12-19)', () => {
    expect([darkScale.canvas, darkScale.card, darkScale.subtle, darkScale.elevated, darkScale.fill, darkScale.fillHover])
      .toEqual(['#1A1A1D', '#222226', '#2A2A2F', '#2D2D32', '#303035', '#38383E']);
    expect(theme.dark.text).toMatchObject({ primary: '#E4E4E7', secondary: '#B1B1B8', muted: '#9A9AA2' });
    expect(theme.dark.action).toMatchObject({ primary: '#D4D4D8', primaryHover: '#E4E4E7', primaryPressed: '#BEBEC4' });
    expect(theme.dark.text.onAction).toBe('#18181B');
    expect(theme.dark.border).toEqual({ hairline: '#34343A', control: '#3F3F46', stroke: '#7A7A83' });
    expect(theme.dark.focus.selection).toBe('#7A7A83');
    expect(theme.dark.state.disabledBg).toBe('#26262A');
    expect(theme.dark.skeleton).toEqual({ base: '#2A2A2F', highlight: '#323237' });
    expect(theme.light.bg.canvas).toBe('#F4F4F6');
    expect(theme.light.surface).toMatchObject({ card: '#FFFFFF', subtle: '#F6F6F8', elevated: '#FFFFFF', fill: '#EFEFF2', fillHover: '#E7E7EB' });
    expect(theme.light.text).toMatchObject({ primary: '#1B1B1F', secondary: '#55555D', muted: '#6B6B73' });
    expect(theme.light.border).toEqual({ hairline: '#E6E6EA', control: '#D9D9DE', stroke: '#85858E' });
    expect(theme.light.action.primary).toBe('#111113');
  });

  test('без чистого #000/#FFF для поверхонь і основного тексту в темній', () => {
    const d = theme.dark;
    for (const c of [d.bg.canvas, d.surface.card, d.surface.subtle, d.surface.elevated, d.text.primary, d.action.primary, d.action.primaryHover]) {
      expect(c.toUpperCase()).not.toMatch(/^#(000000|FFFFFF)$/);
    }
  });

  test('світла: secondary/muted ≥ 4.5:1, stroke і selection ≥ 3:1 на кожній поверхні', () => {
    const l = theme.light;
    for (const bg of [l.bg.canvas, l.surface.card, l.surface.subtle, l.surface.elevated, l.surface.fill]) {
      expect(contrast(l.text.secondary, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(l.text.muted, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(l.border.stroke, bg)).toBeGreaterThanOrEqual(3);
      expect(contrast(l.focus.selection, bg)).toBeGreaterThanOrEqual(3);
    }
    expect(contrast(l.text.onAction, l.action.primary)).toBeGreaterThanOrEqual(4.5);
  });

  test('основна дія темної: текст ≥ 4.5:1 у всіх станах', () => {
    const d = theme.dark;
    for (const bg of [d.action.primary, d.action.primaryHover, d.action.primaryPressed]) {
      expect(contrast(d.text.onAction, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('нейтральний сірий: канали RGB розходяться не більше ніж на 10', () => {
    for (const hex of Object.values(darkScale)) {
      const h = hex.replace('#', '');
      const ch = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
      expect(Math.max(...ch) - Math.min(...ch)).toBeLessThanOrEqual(10);
    }
  });

  test('суцільні поверхні: без мешу, скло непрозоре, canvas один', () => {
    const g = glass.dark;
    expect(g.mesh.blobs).toHaveLength(0);
    expect(g.mesh.base).toBe(theme.dark.bg.canvas);
    expect(theme.dark.bg.canvas).toBe('#1A1A1D');
    for (const c of [g.surface, g.surfaceStrong, g.surfaceSubtle, g.solid.card, g.solid.strong, g.solid.subtle, overlay.dark.solid, overlay.dark.fillNoBlur]) {
      expect(c).toMatch(/^#[0-9A-F]{6}$/i);
    }
    const alpha = Number(/rgba\([^)]*,\s*([\d.]+)\)/.exec(overlay.dark.fill)?.[1]);
    expect(alpha).toBeGreaterThanOrEqual(0.94);
  });

  test('акценти й фінанси ≥ 3:1 на усіх поверхнях', () => {
    const accents = Object.values(glass.dark.accent).flatMap(a => [a.solid, a.fill, a.ink]);
    for (const fg of [...accents, financeDark.income, financeDark.expense]) {
      for (const bg of Object.values(SURFACES)) expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
    }
    for (const bg of Object.values(SURFACES)) {
      expect(contrast(financeDark.income, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(financeDark.expenseInk, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('фінанси: світла тема без змін, темна — #0ECB81 / #F6465D', () => {
    expect(finColors(false)).toEqual({ income: theme.light.status.success, expense: theme.light.status.danger, expenseInk: theme.light.status.danger });
    expect(finColors(true).income).toBe('#0ECB81');
    expect(finColors(true).expense).toBe('#F6465D');
  });
});

// WCAG 1.4.11 (rc1): межа полів вводу / контролів форм у темній темі.
describe('темна межа контролів (WCAG 1.4.11)', () => {
  test('controlBorder ≥ 3:1 на card і elevated', () => {
    expect(contrast(darkScale.controlBorder, darkScale.card)).toBeGreaterThanOrEqual(3);
    expect(contrast(darkScale.controlBorder, darkScale.elevated)).toBeGreaterThanOrEqual(3);
  });

  test('проходить на canvas/subtle/fill; паритет із вебом --ds-stroke-accessible (#7A7A83)', () => {
    for (const bg of [darkScale.canvas, darkScale.subtle, darkScale.fill, darkScale.hover]) {
      expect(contrast(darkScale.controlBorder, bg)).toBeGreaterThanOrEqual(3);
    }
    expect(darkScale.controlBorder).toBe('#7A7A83');
  });

  test('darkControlBorder: темна — 1 px controlBorder, світла — без змін (null)', () => {
    expect(darkControlBorder(true)).toEqual({ borderWidth: 1, borderColor: darkScale.controlBorder });
    expect(darkControlBorder(false)).toBeNull();
  });
});
