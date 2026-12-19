/** Native adaptation of @atlaskit/tokens 20 shape/spacing foundations.
 * Atlaskit is React DOM; native controls retain touch targets and Dynamic Type.
 *
 * Fluent 2 (паритет із вебом app/fluent.css, 2026-12-19): радіуси на шкалі
 * constants/theme.ts → radius (картки 8, контроли/вкладені 4, pill),
 * бо ~700 стилів беруть їх саме звідси:
 *   xsmall   4  кейкапи, крихітні мітки
 *   small    4  дрібні бейджі, чекбокси, лічильники
 *   medium   4  контроли, рядки, кнопки (radius.control)
 *   large    4  поля вводу, вкладені блоки (radius.nestedCompact)
 *   xlarge   8  компактні картки, аркуші (radius.cardCompact)
 *   xxlarge  8  картки, верх bottom-sheet (radius.card)
 * Нові стилі беріть із constants/theme.ts (radius.*) напряму.
 *
 * Unslop: ваги типографіки — 500/600 (700+ не використовуємо).
 */
export const Atlas = {
  radius: { xsmall: 4, small: 4, medium: 4, large: 4, xlarge: 8, xxlarge: 8 },
  space: { s025: 2, s050: 4, s075: 6, s100: 8, s150: 12, s200: 16, s300: 24, s400: 32 },
  type: {
    headingWeight: '600' as const,
    strongWeight: '600' as const,
    label: {fontSize:12, lineHeight:16, fontWeight:'500' as const},
    body: {fontSize:14, lineHeight:20},
    heading: {fontSize:24, lineHeight:28, fontWeight:'500' as const},
  },
  controlHeight: 44,
} as const;
