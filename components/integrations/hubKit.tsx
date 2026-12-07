/**
 * components/integrations/hubKit.tsx — дрібні складові карток хабу
 * «Налаштування → Інтеграції» (worksection-2way §M2): картка, pill-кнопка,
 * поле, перемикач, рядок чипів. Той самий Omni-рецепт, що й у
 * IntegrationsScreen: суцільна bento-картка (surface.card + мʼяка тінь),
 * вибраний чип — action.primary.
 *
 * Без use-ds/theme-context: картки рендеряться в тестах без нативного сховища.
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View, useColorScheme } from 'react-native';

import { fontFamily, shadow } from '@/constants/theme';
import { dsTheme } from '@/components/shared/dsTheme';

export function useHubTheme() {
  const isDark = useColorScheme() === 'dark';
  const t = dsTheme(isDark);
  return {
    isDark,
    t,
    text: t.text.primary,
    sub: t.text.secondary,
    cardStyle: { backgroundColor: t.surface.card, ...shadow[isDark ? 'dark' : 'light'].card },
  };
}

/** `{name}` → значення. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) => (key in vars ? String(vars[key]) : m));
}

export function HubCard({ title, subtitle, right, children, testID }: {
  title: string; subtitle?: string; right?: React.ReactNode; children?: React.ReactNode; testID?: string;
}) {
  const { text, sub, cardStyle } = useHubTheme();
  return (
    <View testID={testID} style={[s.card, cardStyle]}>
      <View style={s.headRow}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text accessibilityRole="header" style={[s.heading, { color: text }]}>{title}</Text>
          {subtitle ? <Text style={{ color: sub, fontSize: 13 }}>{subtitle}</Text> : null}
        </View>
        {right}
      </View>
      {children}
    </View>
  );
}

export function HubButton({ label, onPress, active = false, disabled = false, tone = 'neutral', accessibilityLabel }: {
  label: string; onPress: () => void; active?: boolean; disabled?: boolean;
  tone?: 'neutral' | 'primary' | 'danger'; accessibilityLabel?: string;
}) {
  const { t } = useHubTheme();
  const primary = active || tone === 'primary';
  const bg = primary ? t.action.primary : t.surface.subtle;
  const color = primary ? t.text.onAction : tone === 'danger' ? t.status.danger : t.text.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled, selected: active }}
      disabled={disabled}
      onPress={onPress}
      style={[s.button, { backgroundColor: bg, opacity: disabled ? 0.5 : 1 }]}>
      <Text style={{ color, fontFamily: fontFamily.semibold }}>{label}</Text>
    </Pressable>
  );
}

export function HubField({ label, value, onChange, secret = false, placeholder, keyboardType, maxLength }: {
  label: string; value: string; onChange: (v: string) => void; secret?: boolean; placeholder?: string;
  keyboardType?: 'default' | 'url' | 'email-address'; maxLength?: number;
}) {
  const { t, text } = useHubTheme();
  return (
    <View style={s.field}>
      <Text style={{ color: text }}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        secureTextEntry={secret}
        placeholder={placeholder}
        placeholderTextColor={t.text.muted}
        keyboardType={keyboardType}
        maxLength={maxLength}
        autoCapitalize="none"
        autoCorrect={false}
        style={[s.input, { color: text, backgroundColor: t.surface.subtle }]}
      />
    </View>
  );
}

export function HubToggle({ label, value, onChange, disabled = false }: {
  label: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean;
}) {
  const { text } = useHubTheme();
  return (
    <View style={s.toggle}>
      <Text style={{ color: text, flex: 1 }}>{label}</Text>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} disabled={disabled} />
    </View>
  );
}

/** Горизонтальний ряд чипів: дотики проходять і з відкритою клавіатурою. */
export function HubChips({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={s.chips}>
      {children}
    </ScrollView>
  );
}

export function HubRow({ children }: { children: React.ReactNode }) {
  return <View style={s.row}>{children}</View>;
}

export function HubError({ text }: { text: string }) {
  const { t } = useHubTheme();
  if (!text) return null;
  return <Text accessibilityRole="alert" style={{ color: t.status.danger }}>{text}</Text>;
}

export function HubNote({ text, tone = 'sub' }: { text: string; tone?: 'sub' | 'text' | 'warning' }) {
  const { t, sub } = useHubTheme();
  if (!text) return null;
  const color = tone === 'warning' ? t.status.warning : tone === 'text' ? t.text.primary : sub;
  return <Text accessibilityLiveRegion="polite" style={{ color, fontSize: 13, lineHeight: 18 }}>{text}</Text>;
}

export function HubSection({ title, children }: { title: string; children: React.ReactNode }) {
  const { text } = useHubTheme();
  return (
    <View style={s.section}>
      <Text accessibilityRole="header" style={[s.sectionTitle, { color: text }]}>{title}</Text>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  card: { padding: 20, borderRadius: 16, gap: 12, marginBottom: 16 },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heading: { fontSize: 17, fontFamily: fontFamily.semibold },
  sectionTitle: { fontSize: 15, fontFamily: fontFamily.semibold },
  section: { gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chips: { flexDirection: 'row', gap: 8 },
  button: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, minHeight: 44, justifyContent: 'center' },
  input: { borderRadius: 12, padding: 12, minHeight: 44, fontFamily: fontFamily.regular },
  field: { gap: 6 },
  toggle: { flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 8 },
});
