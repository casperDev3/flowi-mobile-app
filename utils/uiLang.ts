/**
 * Поточна мова інтерфейсу для чистих форматерів, яким нема як дістати
 * `useI18n()` (fmtSleep, тривалості в картках). Виставляє I18nProvider
 * (store/i18n.tsx) синхронно під час рендеру.
 */
export type UiLang = 'uk' | 'en';

let current: UiLang = 'uk';

export function setUiLang(lang: UiLang): void {
  current = lang;
}

export function getUiLang(): UiLang {
  return current;
}

/** Коротка тривалість у хвилинах: «1г 30хв» / «1h 30m», «2 год» / «2 h», «30 хв» / «30 min». */
export function formatDurationShort(mins: number, lang: UiLang = current): string {
  const total = Math.max(0, Math.round(mins));
  const h = Math.floor(total / 60), m = total % 60;
  if (lang === 'en') {
    if (h > 0 && m > 0) return `${h}h ${m}m`;
    if (h > 0) return `${h} h`;
    return `${m} min`;
  }
  if (h > 0 && m > 0) return `${h}г ${m}хв`;
  if (h > 0) return `${h} год`;
  return `${m} хв`;
}

const UNIT_EN: Record<string, string> = {
  'кк': 'kcal', 'ккал': 'kcal', 'т': 'k', 'л': 'L', 'мл': 'ml', 'кг': 'kg', 'см': 'cm',
  'уд': 'bpm', 'с': 's', 'уд/хв': 'bpm', 'кр': 'steps', 'год': 'h', 'хв': 'min', 'г': 'g', 'км': 'km',
};

/** Одиниця виміру мовою інтерфейсу (у коді вони записані українською). */
export function unitLabel(unit: string, lang: UiLang = current): string {
  return lang === 'en' ? (UNIT_EN[unit] ?? unit) : unit;
}

/**
 * Дріб з одним знаком мовою інтерфейсу: «7,8» (uk — кома) / «7.8» (en);
 * ціле — без «,0». Українські підписи одиниць — через пробіл («78,4 кг»).
 */
export function formatDecimal(value: number, lang: UiLang = current): string {
  const rounded = Math.round(value * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return lang === 'en' ? text : text.replace('.', ',');
}

/** «7,8 тис.» / «7.8k» для кроків, інакше ціле число. */
export function formatSteps(steps: number, lang: UiLang = current): string {
  if (steps < 1000) return `${Math.round(steps)}`;
  return lang === 'en' ? `${formatDecimal(steps / 1000, lang)}k` : `${formatDecimal(steps / 1000, lang)} тис.`;
}

/** «1,5 л» / «1.5 L», «500 мл» / «500 ml». */
export function formatWater(ml: number, lang: UiLang = current): string {
  if (lang === 'en') return ml >= 1000 ? `${formatDecimal(ml / 1000, lang)} L` : `${Math.round(ml)} ml`;
  return ml >= 1000 ? `${formatDecimal(ml / 1000, lang)} л` : `${Math.round(ml)} мл`;
}

/** «1540 ккал» / «1540 kcal». */
export function formatKcal(kcal: number, lang: UiLang = current): string {
  return lang === 'en' ? `${Math.round(kcal)} kcal` : `${Math.round(kcal)} ккал`;
}
