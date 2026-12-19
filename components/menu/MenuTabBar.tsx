/**
 * components/menu/MenuTabBar.tsx — вкладки «Меню · Звернення · Учасники ·
 * Група» одним сегментованим перемикачем, як FinanceTabBar на «Фінансах».
 *
 * Телефон: сегменти на всю ширину. Планшет: за вмістом, ліворуч під
 * заголовком. Лічильник звернень на розгляді — пігулкою в сегменті.
 */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useI18n } from '@/store/i18n';

import type { MenuTab } from './model';
import type { MenuColors } from './theme';
import { fontFamily } from '@/constants/theme';

const LABELS: Record<MenuTab, string> = {
  menu: 'Меню',
  requests: 'Звернення',
  members: 'Учасники',
  settings: 'Група',
};

// 40 + 3 + 3 у межах смуги (padding 3) = 46: ціль ≥44 без виходу за bounds батька (A11Y-08).
const SEG_HIT = { top: 3, bottom: 3, left: 1, right: 1 } as const;

export function MenuTabBar({
  tabs,
  active,
  onChange,
  pending,
  c,
  stretch,
}: {
  tabs: readonly MenuTab[];
  active: MenuTab;
  onChange: (tab: MenuTab) => void;
  /** Звернень на розгляді — лічильник на «Звернення». */
  pending: number;
  c: MenuColors;
  stretch: boolean;
}) {
  const { tr } = useI18n();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={tr.menu.tabsLabel}
      style={[
        st.bar,
        { borderBottomColor: c.border },
        stretch ? { alignSelf: 'stretch' } : { alignSelf: 'flex-start' },
      ]}>
      {tabs.map((tab) => {
        const on = tab === active;
        const count = tab === 'requests' ? pending : 0;
        const label = LABELS[tab] + (count ? ' · ' + count : '');
        return (
          <TouchableOpacity
            key={tab}
            onPress={() => onChange(tab)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={label}
            hitSlop={SEG_HIT}
            // Fluent 2 (паритет із вебом .ds-tab): прозоре тло, активна — пряма риска 2 px.
            style={[st.seg, stretch && st.segStretch]}>
            {on ? <View pointerEvents="none" style={[st.underline, { backgroundColor: c.primary }]} /> : null}
            <Text numberOfLines={1} style={{ color: on ? c.text : c.sub, fontSize: 13, fontFamily: fontFamily.semibold }}>
              {LABELS[tab]}
            </Text>
            {count > 0 ? (
              <View style={[st.count, { backgroundColor: c.primary }]}>
                <Text style={[st.countText, { color: c.onPrimary }]}>{count > 99 ? '99+' : count}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const st = StyleSheet.create({
  // Fluent 2 (як SectionTabs): прозорі вкладки, пряма лінія hairline знизу.
  bar: { flexDirection: 'row', paddingTop: 4, gap: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  seg: {
    flexDirection: 'row',
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  underline: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, borderRadius: 0 },
  segStretch: { flexGrow: 1, flexShrink: 1, flexBasis: 'auto', paddingHorizontal: 6 },
  count: { minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  countText: { fontSize: 11, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] },
});
