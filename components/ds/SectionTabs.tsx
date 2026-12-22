/**
 * components/ds/SectionTabs.tsx — вкладки розділу (Fluent 2, паритет із вебом
 * .ds-tab, 2026-12-19).
 *
 * Активна — прозоре тло, text.primary і ПРЯМА риска 2 px знизу (окремий View,
 * borderRadius 0, колір action.primary ≥ 3:1 на всіх поверхнях); неактивна —
 * text.secondary (≥ 4.5:1). Під рядком — пряма лінія hairline.
 * Горизонтальна прокрутка, коли не вміщаються. Вкладка 36pt + hitSlop 4 = 44.
 * Ролі: контейнер tablist, пункт tab + selected.
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { IconSymbol, type IconSymbolName } from '@/components/ui/icon-symbol';
import { fontFamily, radius } from '@/constants/theme';
import { useDS } from '@/hooks/use-ds';

export type SectionTab<K extends string = string> = {
  key: K;
  label: string;
  icon?: IconSymbolName;
  /** Число; рядок — заглушка до завантаження («–»), щоб бейдж не з'являвся стрибком. */
  count?: number | string;
  testID?: string;
};

export type SectionTabsProps<K extends string = string> = {
  tabs: readonly SectionTab<K>[];
  value: K;
  onChange: (key: K) => void;
  accessibilityLabel?: string;
  /** Поля прокрутки від краю до краю (як у PageHeader). */
  bleed?: number;
  style?: StyleProp<ViewStyle>;
};

export function SectionTabs<K extends string = string>({
  tabs, value, onChange, accessibilityLabel, bleed = 0, style,
}: SectionTabsProps<K>) {
  const { t } = useDS();
  // Пастка Yoga: track.flexGrow 0 явніший за скорочення `flex` від виклику, і
  // `style={{ flex: 1 }}` давав flexBasis 0 + flexGrow 0 → ширина 0. Якщо
  // виклик просить flex без flexGrow — переносимо його у flexGrow.
  const flat = StyleSheet.flatten(style);
  const growFix = flat && typeof flat.flex === 'number' && flat.flexGrow == null ? { flexGrow: flat.flex } : null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[st.track, { borderBottomColor: t.border.hairline }, bleed ? { marginHorizontal: -bleed } : null, style, growFix]}
      contentContainerStyle={[st.row, bleed ? { paddingHorizontal: bleed } : null]}>
      {tabs.map(tab => {
        const active = tab.key === value;
        const fg = active ? t.text.primary : t.text.secondary;
        return (
          <Pressable
            key={tab.key}
            testID={tab.testID}
            onPress={() => onChange(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={tab.count != null ? `${tab.label}, ${tab.count}` : tab.label}
            hitSlop={{ top: 4, bottom: 4 }}
            style={({ pressed }) => [
              st.pill,
              pressed && !active ? { backgroundColor: t.surface.fill } : null,
            ]}>
            {active ? <View pointerEvents="none" style={[st.underline, { backgroundColor: t.action.primary }]} /> : null}
            {tab.icon ? <IconSymbol name={tab.icon} size={14} color={fg} /> : null}
            <Text numberOfLines={1} maxFontSizeMultiplier={1.4} style={[st.label, { color: fg }]}>
              {tab.label}
            </Text>
            {tab.count != null ? (
              <View style={[st.count, { backgroundColor: t.surface.fill }]}>
                <Text style={[st.countText, { color: fg }]}>{tab.count}</Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  track: { flexGrow: 0, borderBottomWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 4 },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    minHeight: 36, paddingHorizontal: 12, borderRadius: radius.control,
  },
  // Пряма риска активної вкладки: окремий шар, без радіуса й тіні.
  underline: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, borderRadius: 0 },
  label: { fontSize: 13, fontFamily: fontFamily.semibold },
  count: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  countText: { fontSize: 11, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] },
});
