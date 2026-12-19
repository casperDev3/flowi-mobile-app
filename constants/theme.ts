/**
 * constants/theme.ts — Flowi Design System v2 («м'який мінімалізм»).
 *
 * Єдине джерело кольорів, радіусів, відступів, тіней і типографіки для
 * мобільного застосунку. Назви токенів — семантичні й ТІ САМІ, що на вебі
 * (CSS-змінні `--ds-<група>-<назва>`), лише в camelCase-вкладених об'єктах:
 *   bg.canvas, surface.card, text.primary, action.primary, accent.lime …
 *
 * Світла й темна теми мають однакову структуру; темна — НЕ інверсія
 * світлої: власні значення, а «підйом» поверхні — яскравістю
 * (surface.elevated), а не тінню.
 *
 * Як брати в компоненті: `const { t } = useDS()` (hooks/use-ds.ts), далі
 * `t.surface.card`, `t.text.secondary` тощо. Рецепт міграції —
 * docs/design-system-v2.md.
 *
 * Канонічні значення — tokens.json дизайн-системи; змінюйте синхронно з вебом.
 */
import { Platform, type TextStyle, type ViewStyle } from 'react-native';

// ─── Кольори ──────────────────────────────────────────────────────────────────

/*
 * Палітра — паритет із вебом flowi-web-app/app/fluent.css (Fluent 2, 2026-12-19).
 * Правило: у темній темі вищий шар = світліший (canvas < card < subtle <
 * elevated), жодних чистих #000/#FFF для поверхонь і основного тексту в темній.
 * У світлій — білі картки на сіруватому полотні, subtle трохи темніший за картку.
 * Контраст (WCAG): muted/secondary ≥ 4.5:1 на canvas/card/subtle/elevated/fill;
 * межі контролів, кільце вибору й активні індикатори — ≥ 3:1 (border.stroke).
 * border.control — декоративна межа (як веб --ds-control-border), НЕ для 3:1.
 * fillHover — лише стан натискання, не поверхня під текст.
 */
const light = {
  bg: {
    canvas: '#F4F4F6',
  },
  surface: {
    card: '#FFFFFF',
    subtle: '#F6F6F8',
    elevated: '#FFFFFF',
    /** Заливка контенту/контролів (веб --ds-content-fill). */
    fill: '#EFEFF2',
    /** Натиснутий/hover стан заливки (веб --ds-content-fill-hover). */
    fillHover: '#E7E7EB',
    overlay: 'rgba(17,17,19,0.40)',
    glass: 'rgba(255,255,255,0.72)',
  },
  border: {
    hairline: '#E6E6EA',
    /** Декоративна межа контролу (веб --ds-control-border) — < 3:1. */
    control: '#D9D9DE',
    /** Доступна межа: поля, чекбокси, індикатори ≥ 3:1 (веб --ds-stroke-accessible). */
    stroke: '#85858E',
  },
  text: {
    primary: '#1B1B1F',
    secondary: '#55555D',
    /** Placeholder, мета — ≥ 4.5:1 на canvas/card/subtle/fill (веб --ds-text-muted). */
    muted: '#6B6B73',
    onAction: '#FFFFFF',
    onAccent: '#111113',
  },
  action: {
    primary: '#111113',
    primaryHover: '#2A2A2E',
    primaryPressed: '#000000',
    secondary: '#F5F5F7',
    secondaryText: '#111113',
  },
  accent: {
    /** Бейджі значень на графіках, підсвітка активного стовпця. */
    lime: '#DDF54A',
    /** Прогрес-бари, gauge, тултіпи графіків, бейдж «7 днів». */
    amber: '#F6B93B',
    /** AI-блоки, AI Insights, асистент; також focus ring. */
    lavender: '#B8A4F8',
    lavenderSoft: '#EDE6FF',
    /** Тонкі тіки-індикатори, високий пріоритет, алерти. */
    coral: '#E8543F',
  },
  status: {
    success: '#22A55B',
    warning: '#F6B93B',
    danger: '#E8543F',
    info: '#4F7CF7',
  },
  focus: {
    ring: '#B8A4F8',
    /** Кільце вибору / рамка вибраного елемента ≥ 3:1 (веб --ds-selection-ring). */
    selection: '#85858E',
  },
  state: {
    disabledBg: '#F6F6F8',
    disabledText: '#A1A1AA',
  },
  skeleton: {
    base: '#EFEFF2',
    highlight: '#F6F6F8',
  },
  gradient: {
    /** ЛИШЕ promo-блоки (Upgrade to Pro тощо) разом із frosted glass. */
    iridescent: ['#CFE3FF', '#F6D9F0', '#FFE3B8'] as const,
    /** Glow поверх iridescent (у світлій темі не потрібен). */
    iridescentGlow: 'rgba(184,164,248,0)',
    /** ЛИШЕ радіальна сфера асистента. */
    aiOrb: ['#7B5CFF', '#FF7AC6', '#FFB86B'] as const,
    /** Тло AI-блоків. */
    aiSurface: ['#EDE6FF', '#F6F1FF'] as const,
    /**
     * Omni: фірмовий градієнт (фіолет → бурштин) — ЛИШЕ підсвітка даних:
     * активний стовпець, сегментний прогрес, повзунок таймлайну, AI-сфера.
     * Вертикальний (згори фіолет) для стовпців, горизонтальний — для прогресу.
     */
    signature: ['#7F0BE8', '#F4AA2D'] as const,
    /** Omni: м'яка лавандово-рожева змивка AI-карток (BentoCard variant="ai"). */
    aiCard: ['#EFE4FF', '#FBE6F4'] as const,
  },
  /**
   * Omni: «темна» виділена картка (одна на сторінку максимум — напр. найближча
   * зустріч). Світла тема — чорнильна #11141B, темна — піднята #2D2D32.
   * Текст: primary ≥ 15:1, secondary ≥ 7:1 в обох темах; CTA — біла pill.
   */
  featured: {
    bg: '#11141B',
    text: '#FFFFFF',
    textSecondary: 'rgba(255,255,255,0.72)',
    action: '#FFFFFF',
    actionText: '#11141B',
    hairline: 'rgba(255,255,255,0.12)',
  },
};

/** Структура теми — спільна для light і dark. */
export type DSTheme = {
  [G in keyof typeof light]: {
    [K in keyof (typeof light)[G]]: (typeof light)[G][K] extends readonly string[]
      ? readonly [string, string, ...string[]]
      : string;
  };
};

/**
 * Нейтрально-сіра шкала темної теми. Паритет із вебом app/fluent.css
 * (2026-12-19): вищий шар — світліший, canvas < card < subtle < elevated <
 * fill < fillHover; без чистого #000/#FFF для поверхонь і тексту.
 * Контрасти — __tests__/dark-theme-rc1.test.ts.
 */
export const darkScale = {
  canvas: '#1A1A1D',
  card: '#222226',
  /** Вкладені блоки, поля вводу, чипи (веб --ds-surface-subtle). */
  subtle: '#2A2A2F',
  /** Піднята поверхня: поповери, аркуші, діалоги (веб --ds-surface-elevated). */
  elevated: '#2D2D32',
  /** Заливка контенту/контролів, тиха кнопка (веб --ds-content-fill). */
  fill: '#303035',
  /** Натиснутий/hover стан заливки — лише стан, не поверхня під текст. */
  fillHover: '#38383E',
  /** Стан hover/pressed рядка (= fill: тут muted ще ≥ 4.5:1). */
  hover: '#303035',
  border: '#34343A',
  /** Декоративна межа контролу / вкладених блоків (веб --ds-control-border), < 3:1. */
  borderStrong: '#3F3F46',
  /**
   * WCAG 1.4.11: межа полів вводу й контролів форм, кільце вибору, активні
   * індикатори — веб `--ds-stroke-accessible` / `--ds-selection-ring`:
   * ≥ 3:1 на canvas (4.08), card (3.73), subtle (3.36), elevated (3.22), fill (3.09).
   */
  controlBorder: '#7A7A83',
  textPrimary: '#E4E4E7',
  textSecondary: '#B1B1B8',
  textMuted: '#9A9AA2',
  disabledBg: '#26262A',
  skeletonBase: '#2A2A2F',
  skeletonHighlight: '#323237',
} as const;

/**
 * Межа поля вводу / контролу форми для схеми: темна — 1 px {@link darkScale.controlBorder}
 * (WCAG 1.4.11), світла — `null` (світлу тему не змінюємо, рішення власника).
 */
export function darkControlBorder(isDark: boolean): { borderWidth: number; borderColor: string } | null {
  return isDark ? { borderWidth: 1, borderColor: darkScale.controlBorder } : null;
}

/** Кольори фінансів у ТЕМНІЙ темі (світла бере status.success / status.danger). */
export const financeDark = {
  income: '#0ECB81',
  /** Заливки (стовпці, крапки). */
  expense: '#F6465D',
  /** Текст сум витрат: ≥ 5:1 на всіх темних поверхнях. */
  expenseInk: '#FF6B7D',
} as const;

/** Дохід / витрата для схеми: світла — status.success / status.danger (без змін), темна — {@link financeDark}. */
export function finColors(isDark: boolean): { income: string; expense: string; expenseInk: string } {
  return isDark
    ? { income: financeDark.income, expense: financeDark.expense, expenseInk: financeDark.expenseInk }
    : { income: light.status.success, expense: light.status.danger, expenseInk: light.status.danger };
}

const dark: DSTheme = {
  bg: {
    canvas: darkScale.canvas,
  },
  surface: {
    card: darkScale.card,
    subtle: darkScale.subtle,
    elevated: darkScale.elevated,
    fill: darkScale.fill,
    fillHover: darkScale.fillHover,
    overlay: 'rgba(0,0,0,0.60)',
    glass: 'rgba(34,34,38,0.96)',
  },
  border: {
    hairline: darkScale.border,
    control: darkScale.borderStrong,
    stroke: darkScale.controlBorder,
  },
  text: {
    primary: darkScale.textPrimary,
    secondary: darkScale.textSecondary,
    muted: darkScale.textMuted,
    onAction: '#18181B',
    onAccent: '#111113',
  },
  action: {
    // Приглушений світлий (zinc-300), не майже білий: на canvas не «світиться» плямою.
    primary: '#D4D4D8',
    primaryHover: '#E4E4E7',
    primaryPressed: '#BEBEC4',
    secondary: darkScale.fill,
    secondaryText: darkScale.textPrimary,
  },
  accent: {
    lime: '#CDEB3A',
    amber: '#F2B135',
    lavender: '#B8A4F8',
    lavenderSoft: 'rgba(184,164,248,0.22)',
    coral: '#E8543F',
  },
  status: {
    success: '#2FBF6C',
    warning: '#F2B135',
    danger: '#EF6450',
    info: '#6A90FA',
  },
  focus: {
    ring: '#B8A4F8',
    selection: darkScale.controlBorder,
  },
  state: {
    disabledBg: darkScale.disabledBg,
    disabledText: '#6A6A72',
  },
  skeleton: {
    base: darkScale.skeletonBase,
    highlight: darkScale.skeletonHighlight,
  },
  gradient: {
    iridescent: ['#1E3A66', '#5A2752', '#6B4419'],
    iridescentGlow: 'rgba(184,164,248,0.15)',
    aiOrb: ['#7B5CFF', '#FF7AC6', '#FFB86B'],
    aiSurface: ['rgba(123,92,255,0.25)', 'rgba(184,164,248,0.12)'],
    // Трохи світліші кінці — щоб градієнт не «тонув» на темному canvas.
    signature: ['#9B3BFF', '#F7B84A'],
    aiCard: ['rgba(127,11,232,0.30)', 'rgba(244,170,45,0.12)'],
  },
  featured: {
    bg: darkScale.elevated,
    text: darkScale.textPrimary,
    textSecondary: '#C7C7CC',
    action: '#D4D4D8',
    actionText: '#18181B',
    hairline: 'rgba(255,255,255,0.10)',
  },
};

export type DSScheme = 'light' | 'dark';

/** Теми DS v2: `theme.light` / `theme.dark` — однакова структура. */
export const theme: Readonly<Record<DSScheme, DSTheme>> = { light: light as DSTheme, dark };

// ─── Liquid Glass (DS v2.1) ──────────────────────────────────────────────────

/**
 * Акценти шару скла. Кожен модуль має свій (див. {@link moduleAccent}), і
 * кожен акцент — це набір ролей, а не один колір, бо «той самий» лайм не
 * може бути водночас заливкою під темним текстом і текстом на білому склі:
 *
 *   solid  — велика заливка під text.onAccent (#111113): вибраний чип, бейдж,
 *            кільце в темній темі. Темний текст на всіх ≥ 4.99:1.
 *   fill   — тонкі індикатори (прогрес, кільця, графіки, крапки): ≥ 3:1 на
 *            склі (WCAG 1.4.11). У світлій — глибший тон, у темній = solid.
 *   ink    — іконки й текст акцентом на склі: ≥ 4.5:1 (світла ~4.6–5.6 на
 *            скляному тлі, темна ≥ 6.4). Завжди `#RRGGBB` — споживачі
 *            дописують альфу (`ink + '22'`).
 *   tint   — тонована «змивка» скла (rgba) — KPI-картки, icon-chip, активний
 *            пункт навігації.
 *   glow   — колір м'якого світіння (shadowColor) активного пункту / CTA.
 *   onSolid — колір тексту/іконки поверх solid.
 */
export type GlassAccent = 'lime' | 'amber' | 'lavender' | 'coral' | 'info' | 'success';

export type GlassAccentRoles = {
  solid: string;
  fill: string;
  ink: string;
  tint: string;
  glow: string;
  onSolid: string;
};

export type GlassMeshBlob = {
  color: string;
  /** Непрозорість центру плями (0…1); край — 0. */
  opacity: number;
  /** Центр і радіуси — частки ширини/висоти екрана (0…1). */
  cx: number;
  cy: number;
  rx: number;
  ry: number;
};

export type GlassTokens = {
  /** Основна скляна поверхня (картки, таб-бар, сайдбар). */
  surface: string;
  /** Щільніше скло під щільний текст: модалки, поповери, шапки, таб-бар. */
  surfaceStrong: string;
  /** Вкладене скло (рядки списку в картці, інпути, чипи) — БЕЗ власного блюру. */
  surfaceSubtle: string;
  /** Спекулярний обідок (1px) — світліший верхній край. */
  rim: string;
  /** Нижній/тіньовий край обідка. */
  rimShade: string;
  /** Внутрішній верхній відблиск (градієнт від цього кольору до прозорого). */
  highlight: string;
  /** Розмиття (CSS px, як на вебі) і насиченість — довідково, для паритету з вебом. */
  blur: number;
  saturate: number;
  /** Інтенсивність expo-blur (0–100), що на iOS візуально відповідає blur вище. */
  blurIntensity: number;
  blurTint: 'systemUltraThinMaterialLight' | 'systemUltraThinMaterialDark';
  /** М'яка розсіяна тінь скла (iOS); Android — без elevation (вона просвічує крізь напівпрозоре). */
  shadow: ViewStyle;
  /** Суцільні поверхні для «Зменшення прозорості» (iOS) / prefers-reduced-transparency (веб). */
  solid: { card: string; strong: string; subtle: string };
  /** Кольорова сітка canvas: основа + розмиті радіальні плями (unslop: приглушено ~40%, лише підкладка під скло). */
  mesh: { base: string; blobs: readonly GlassMeshBlob[] };
  accent: Readonly<Record<GlassAccent, GlassAccentRoles>>;
};

const glassLight: GlassTokens = {
  surface: 'rgba(255,255,255,0.55)',
  surfaceStrong: 'rgba(255,255,255,0.72)',
  surfaceSubtle: 'rgba(255,255,255,0.38)',
  rim: 'rgba(255,255,255,0.75)',
  rimShade: 'rgba(17,17,19,0.06)',
  highlight: 'rgba(255,255,255,0.9)',
  blur: 24,
  saturate: 1.8,
  blurIntensity: 40,
  blurTint: 'systemUltraThinMaterialLight',
  shadow: Platform.select<ViewStyle>({
    android: {},
    default: {
      shadowColor: '#111113',
      shadowOpacity: 0.1,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
    },
  }),
  solid: { card: '#FFFFFF', strong: '#FFFFFF', subtle: '#F6F6F8' },
  mesh: {
    base: '#F4F4F6',
    blobs: [
      { color: '#B8A4F8', opacity: 0.22, cx: 0.08, cy: 0.04, rx: 0.85, ry: 0.42 }, // лаванда, вгорі ліворуч
      { color: '#DDF54A', opacity: 0.18, cx: 0.98, cy: 0.1, rx: 0.7, ry: 0.34 },    // лайм, вгорі праворуч
      { color: '#F6B93B', opacity: 0.16, cx: 0.95, cy: 0.95, rx: 0.8, ry: 0.4 },   // бурштин, внизу праворуч
      { color: '#4F7CF7', opacity: 0.12, cx: 0.02, cy: 0.88, rx: 0.75, ry: 0.38 },  // синій, внизу ліворуч
      { color: '#E8543F', opacity: 0.08, cx: 0.9, cy: 0.52, rx: 0.5, ry: 0.26 },   // корал, по центру праворуч
    ],
  },
  accent: {
    lavender: { solid: '#B8A4F8', fill: '#8B6CFF', ink: '#6D4CF5', tint: 'rgba(184,164,248,0.30)', glow: '#8B6CFF', onSolid: '#111113' },
    lime:     { solid: '#DDF54A', fill: '#6E8C00', ink: '#4F6B00', tint: 'rgba(221,245,74,0.30)',  glow: '#B5D400', onSolid: '#111113' },
    amber:    { solid: '#F6B93B', fill: '#B87800', ink: '#8F5400', tint: 'rgba(246,185,59,0.26)',  glow: '#F6B93B', onSolid: '#111113' },
    coral:    { solid: '#E8543F', fill: '#E8543F', ink: '#C23A24', tint: 'rgba(232,84,63,0.18)',   glow: '#E8543F', onSolid: '#111113' },
    info:     { solid: '#4F7CF7', fill: '#4F7CF7', ink: '#2F5BD8', tint: 'rgba(79,124,247,0.20)',  glow: '#4F7CF7', onSolid: '#111113' },
    success:  { solid: '#22A55B', fill: '#1E9450', ink: '#127536', tint: 'rgba(34,165,91,0.20)',   glow: '#22A55B', onSolid: '#111113' },
  },
};

// RC1: темна тема — СУЦІЛЬНІ поверхні (Binance-подібна ясність): скло
// непрозоре, без мешу й блюру, межа 1 px border. GlassSurface/GlassBackdrop/
// ds.glass у темній ідуть суцільною гілкою (див. components/ds/Glass.tsx).
const glassDark: GlassTokens = {
  surface: darkScale.card,
  surfaceStrong: darkScale.elevated,
  surfaceSubtle: darkScale.subtle,
  rim: darkScale.border,
  rimShade: darkScale.border,
  highlight: 'rgba(255,255,255,0)',
  blur: 0,
  saturate: 1,
  blurIntensity: 0,
  blurTint: 'systemUltraThinMaterialDark',
  shadow: Platform.select<ViewStyle>({
    android: {},
    default: {
      shadowColor: '#000000',
      shadowOpacity: 0.3,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 1 },
    },
  }),
  solid: { card: darkScale.card, strong: darkScale.elevated, subtle: darkScale.subtle },
  mesh: {
    // Без кольорових плям: тло = canvas (той самий, що на вебі).
    base: darkScale.canvas,
    blobs: [],
  },
  accent: {
    lavender: { solid: '#B8A4F8', fill: '#B8A4F8', ink: '#B8A4F8', tint: 'rgba(184,164,248,0.24)', glow: '#9B82FF', onSolid: '#111113' },
    lime:     { solid: '#CDEB3A', fill: '#CDEB3A', ink: '#CDEB3A', tint: 'rgba(205,235,58,0.20)',  glow: '#CDEB3A', onSolid: '#111113' },
    amber:    { solid: '#F2B135', fill: '#F2B135', ink: '#F2B135', tint: 'rgba(242,177,53,0.20)',  glow: '#F2B135', onSolid: '#111113' },
    coral:    { solid: '#FF8A75', fill: '#FF8A75', ink: '#FF8A75', tint: 'rgba(232,84,63,0.20)',   glow: '#E8543F', onSolid: '#111113' },
    info:     { solid: '#8FAEFF', fill: '#8FAEFF', ink: '#8FAEFF', tint: 'rgba(106,144,250,0.22)', glow: '#6A90FA', onSolid: '#111113' },
    success:  { solid: '#4CD787', fill: '#4CD787', ink: '#4CD787', tint: 'rgba(47,191,108,0.20)',  glow: '#2FBF6C', onSolid: '#111113' },
  },
};

/** Токени скла: `glass.light` / `glass.dark` (у компоненті — `useDS().g`). */
export const glass: Readonly<Record<DSScheme, GlassTokens>> = { light: glassLight, dark: glassDark };

// ─── «Брудне скло» оверлеїв (Layout System v2.4) ─────────────────────────────

/**
 * Матове («брудне») скло для ВСЬОГО, що з'являється поверх вмісту: аркуші,
 * модалки, меню, поповери, тости, шухляда сайдбара, панель масових дій.
 *
 * На відміну від функціонального Liquid Glass (шапка, таб-бар — прозоре, щоб
 * читався mesh), оверлей мусить ПРИХОВАТИ те, що під ним: щільна заливка
 * ≈0.90–0.92 + сильний блюр (systemThickMaterial) + дрібне зерно ≈3–4% —
 * під ним видно лише розмиту пляму кольору, а не текст. «Зменшити
 * прозорість» → суцільна `solid`. Паритет із вебом `--ds-overlay-*`.
 *
 * Контраст: text.secondary на `solid` — 6.84:1 (світла #55555D на #F6F6F8),
 * 6.43:1 (темна #B1B1B8 на #2D2D32); на композиті fill+blur — не гірше.
 */
export type OverlayTokens = {
  /** Заливка поверх блюру. */
  fill: string;
  /** Android (без блюру) — непрозора заливка: без блюру будь-яка прозорість дає «привид» тексту під аркушем. */
  fillNoBlur: string;
  /** «Зменшити прозорість» / фолбек — суцільна. */
  solid: string;
  blurIntensity: number;
  blurTint: 'systemThickMaterialLight' | 'systemThickMaterialDark';
  /** Непрозорість текстури зерна (assets/images/overlay-noise.png). */
  noiseOpacity: number;
  /** Обідок: верх/боки і низ. */
  rim: string;
  rimShade: string;
  /** Затемнення під модальними оверлеями (аркуш, шухляда, діалог). */
  scrim: string;
  /** Розмиття під scrim (iOS) — фон за модалкою стає нечитабельним. */
  scrimBlurIntensity: number;
};

export const overlay: Readonly<Record<DSScheme, OverlayTokens>> = {
  light: {
    fill: 'rgba(246,246,248,0.90)',
    fillNoBlur: 'rgba(246,246,248,1)',
    solid: '#F6F6F8',
    blurIntensity: 90,
    blurTint: 'systemThickMaterialLight',
    noiseOpacity: 0.035,
    rim: 'rgba(255,255,255,0.85)',
    rimShade: 'rgba(17,17,19,0.08)',
    scrim: 'rgba(17,17,19,0.40)',
    scrimBlurIntensity: 18,
  },
  dark: {
    fill: 'rgba(45,45,50,0.97)',
    fillNoBlur: darkScale.elevated,
    solid: darkScale.elevated,
    blurIntensity: 90,
    blurTint: 'systemThickMaterialDark',
    noiseOpacity: 0.04,
    rim: darkScale.border,
    rimShade: 'rgba(0,0,0,0.45)',
    scrim: 'rgba(0,0,0,0.60)',
    scrimBlurIntensity: 18,
  },
};

/** Токени оверлею поза хуками: `overlayTokens(isDark)`. */
export function overlayTokens(isDark: boolean): OverlayTokens {
  return overlay[isDark ? 'dark' : 'light'];
}

// ─── Зони (Layout System v2.4) ────────────────────────────────────────────────

/**
 * Розміри п'яти зон (Header · Navigation · Static · Main · Dynamic) на
 * планшеті. Main ЗАВЖДИ найширша; Dynamic — друга; Static — найвужча і
 * з'являється поруч лише від `staticFrom` (iPad 13" у ландшафті), інакше живе
 * на вкладці «Сьогодні». Паритет із вебом `--ds-zone-*`.
 */
export const zone = {
  /**
   * Мінімальна ширина головної зони — панелі не стискають її нижче. Не
   * вміщається панель деталей поруч (iPad mini у портреті, Split View) —
   * деталі відкриваються нижнім аркушем, як на телефоні.
   */
  mainMin: 360,
  /** Ширина динамічної панелі (деталі): вузький планшет / звичайна / широке вікно. */
  dynamicCompact: 340,
  /** Нижче цієї ширини ВІКНА — dynamicCompact (iPad у портреті). */
  dynamicCompactBelow: 1000,
  dynamic: 380,
  dynamicLarge: 440,
  /** Від цієї ширини ВІКНА панель деталей стає ширшою. */
  dynamicLargeFrom: 1180,
  /** Ширина статичної зони (контекст: зустрічі дня, KPI). */
  static: 300,
  /** Від цієї ширини ВІКНА статична зона стоїть поруч (інакше — «Сьогодні»). */
  staticFrom: 1280,
  /** Проміжок між зонами й поле від краю. */
  gap: 12,
  /** Нижній аркуш деталей на телефоні: стартова частка висоти й повна. */
  sheetPeek: 0.6,
  sheetFull: 0.94,
  /** Плаваюча «+»: розмір і поле від краю. */
  fab: 56,
  fabInset: 20,
  /** Панель масових дій: висота. */
  bulkBar: 56,
  /** Рядок списку: висота дій свайпу (кожна кнопка). */
  swipeAction: 76,
} as const;

/** Модулі, що мають власний акцент (ключі — як у вебі `--ds-glass-accent-*`). */
export type ModuleKey =
  | 'today' | 'tasks' | 'projects' | 'finance' | 'health' | 'time' | 'notes'
  | 'meetings' | 'calendar' | 'containers' | 'training' | 'settings'
  | 'auth' | 'workouts' | 'menu' | 'integrations' | 'archive' | 'ideas';

/**
 * Акцент модуля. Канон (tokens.json glass.moduleAccent) + мобільні доповнення:
 * auth/archive/ideas → lavender (нейтральний «бренд»), workouts → coral (родина
 * здоров'я), menu → success, integrations → info.
 */
export const moduleAccent: Readonly<Record<ModuleKey, GlassAccent>> = {
  today: 'lavender',
  tasks: 'lavender',
  projects: 'lavender',
  finance: 'lime',
  health: 'coral',
  time: 'amber',
  notes: 'amber',
  meetings: 'info',
  calendar: 'info',
  containers: 'amber',
  training: 'success',
  settings: 'lavender',
  auth: 'lavender',
  workouts: 'coral',
  menu: 'success',
  integrations: 'info',
  archive: 'lavender',
  ideas: 'amber',
};

/** Ролі акценту для схеми: `accentRoles('lime', isDark).ink`. */
export function accentRoles(accent: GlassAccent, isDark: boolean): GlassAccentRoles {
  return glass[isDark ? 'dark' : 'light'].accent[accent];
}

// ─── Форма ────────────────────────────────────────────────────────────────────

/**
 * Радіуси Fluent 2 (паритет із вебом app/fluent.css, 2026-12-19): контроли,
 * кнопки, поля, вкладені блоки — 4; картки — 8. pill лишається круглим —
 * лише для аватарів, крапок статусу, перемикачів і справжніх pill-бейджів.
 */
export const radius = {
  card: 8,
  cardCompact: 8,
  nested: 4,
  nestedCompact: 4,
  control: 4,
  pill: 999,
} as const;

/** Сітка відступів 4 px. */
export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  cardPadding: 24,
  cardPaddingCompact: 20,
  cardGap: 16,
  cardGapCompact: 12,
} as const;

/** Мінімальна зона дотику (HIG / Material). */
export const touchTarget = 44;

// ─── Глибина ──────────────────────────────────────────────────────────────────

/**
 * Тіні. Світла тема — ледь помітна м'яка тінь (RN не вміє дві тіні — беремо
 * ширшу «0 8px 24px rgba(17,17,19,.06)», Android — мінімальна elevation).
 * Темна — БЕЗ тіні: картка «піднімається» яскравішою поверхнею
 * (surface.elevated) і тонким світлим верхнім краєм.
 */
export const shadow: Readonly<Record<DSScheme, { card: ViewStyle; popover: ViewStyle }>> = {
  light: {
    card: Platform.select<ViewStyle>({
      android: { elevation: 1 },
      default: {
        shadowColor: '#111113',
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 8 },
      },
    }),
    popover: Platform.select<ViewStyle>({
      android: { elevation: 6 },
      default: {
        shadowColor: '#111113',
        shadowOpacity: 0.12,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 12 },
      },
    }),
  },
  dark: {
    card: {
      // elevation через яскравість: верхній світлий край замість тіні
      borderTopWidth: 1,
      borderTopColor: darkScale.border,
    },
    popover: Platform.select<ViewStyle>({
      android: { elevation: 8 },
      default: {
        shadowColor: '#000000',
        shadowOpacity: 0.5,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 12 },
      },
    }),
  },
};

// ─── Типографіка ──────────────────────────────────────────────────────────────

/**
 * Родини Manrope (@expo-google-fonts/manrope), вантажаться в app/_layout.tsx.
 * У RN кожна вага — окрема родина: fontWeight разом із кастомною родиною
 * на Android ігнорується, тож вагу задаємо САМЕ назвою родини.
 * Поки шрифт не завантажився (або не завантажився зовсім) — система
 * сама підставляє системний шрифт.
 */
export const fontFamily = {
  light: 'Manrope_300Light',
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
} as const;

/** Вага → родина Manrope (для стилів, що задають fontWeight числом). */
export function fontFor(weight: '300' | '400' | '500' | '600' | '700' | 300 | 400 | 500 | 600 | 700): string {
  switch (String(weight)) {
    case '300': return fontFamily.light;
    case '500': return fontFamily.medium;
    case '600': return fontFamily.semibold;
    case '700': return fontFamily.bold;
    default: return fontFamily.regular;
  }
}

const TABULAR: TextStyle['fontVariant'] = ['tabular-nums'];

/**
 * Типографічна шкала. Кольору тут немає навмисно — він береться з теми
 * (`t.text.primary` / `t.text.secondary`), бо стиль спільний для обох тем.
 * Числові значення — завжди з `fontVariant: ['tabular-nums']` (`type.numeric`).
 */
export const type = {
  /** KPI, лічильники, годинник: великі тонкі цифри, tracking −2%. */
  display: {
    fontFamily: fontFamily.light,
    fontSize: 48,
    lineHeight: 50,
    letterSpacing: -0.96,
    fontVariant: TABULAR,
  } as TextStyle,
  /** Менший display (40) — у вузьких картках/планшетній сітці. */
  displaySm: {
    fontFamily: fontFamily.light,
    fontSize: 40,
    lineHeight: 42,
    letterSpacing: -0.8,
    fontVariant: TABULAR,
  } as TextStyle,
  /** Одиниця біля display-числа (k, s, /5, ₴): ~45% розміру, text.secondary. */
  displayUnit: {
    fontFamily: fontFamily.regular,
    fontSize: 22,
    lineHeight: 26,
    fontVariant: TABULAR,
  } as TextStyle,
  /** H1 сторінки. */
  h1: {
    fontFamily: fontFamily.medium,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.32,
  } as TextStyle,
  /** H2 картки. */
  h2: {
    fontFamily: fontFamily.semibold,
    fontSize: 16,
    lineHeight: 22,
  } as TextStyle,
  body: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  } as TextStyle,
  bodyMedium: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
  } as TextStyle,
  /** Підписи/мета — колір t.text.secondary (не muted!). */
  caption: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
  } as TextStyle,
  /** Підпис кнопки / чипа. */
  label: {
    fontFamily: fontFamily.semibold,
    fontSize: 14,
    lineHeight: 18,
  } as TextStyle,
  /** Домішка для будь-якого числа. */
  numeric: { fontVariant: TABULAR } as TextStyle,
} as const;

// ─── Легасі-експорти шаблону Expo (лишаються робочими) ───────────────────────

/**
 * Старі `Colors` / `Fonts` з шаблону Expo — перепризначені на значення DS v2,
 * щоб ThemedText/ThemedView/useThemeColor і далі працювали без змін.
 */
export const Colors = {
  light: {
    text: light.text.primary,
    background: light.bg.canvas,
    tint: light.action.primary,
    icon: light.text.secondary,
    tabIconDefault: light.text.secondary,
    tabIconSelected: light.action.primary,
  },
  dark: {
    text: dark.text.primary,
    background: dark.bg.canvas,
    tint: dark.action.primary,
    icon: dark.text.secondary,
    tabIconDefault: dark.text.secondary,
    tabIconSelected: dark.action.primary,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: fontFamily.regular,
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: fontFamily.regular,
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "Manrope, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
