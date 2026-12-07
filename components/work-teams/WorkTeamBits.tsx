/**
 * components/work-teams/WorkTeamBits.tsx — дрібні спільні елементи екранів
 * «Робочих команд» (app/work-teams/*): палітра, смужка-повідомлення, бейдж,
 * сегменти вибору ролі, поле вводу. Стиль — як у app/devices.tsx і
 * app/project/[id]/members.tsx (DS v2: surface.subtle, pill, 44pt цілі).
 */
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { IconSymbol, type IconSymbolName } from '@/components/ui/icon-symbol';
import { fontFamily, radius } from '@/constants/theme';
import { getScreenColors } from '@/constants/tokens';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { dsTokens } from '@/hooks/use-ds';

export function useWorkTeamColors() {
  const isDark = useColorScheme() === 'dark';
  const k = dsTokens(isDark);
  return {
    ...getScreenColors('settings', isDark),
    isDark,
    red: k.status.danger,
    green: k.status.success,
    subtle: k.surface.subtle,
    cardBg: k.surface.card,
    action: k.action.primary,
    onAction: k.text.onAction,
    disabledBg: k.state.disabledBg,
    disabledText: k.state.disabledText,
  };
}
export type WorkTeamColors = ReturnType<typeof useWorkTeamColors>;

export function Notice({ c, text, tone = 'info', onRetry, retryLabel, onClose, closeLabel }: {
  c: WorkTeamColors;
  text: string;
  tone?: 'info' | 'error' | 'success';
  onRetry?: () => void;
  retryLabel?: string;
  onClose?: () => void;
  closeLabel?: string;
}) {
  const icon: IconSymbolName = tone === 'error' ? 'exclamationmark.triangle.fill' : tone === 'success' ? 'checkmark.circle.fill' : 'info.circle.fill';
  const color = tone === 'error' ? c.red : tone === 'success' ? c.green : c.sub;
  return (
    <View style={[st.notice, { backgroundColor: c.subtle }]} accessibilityLiveRegion="polite" accessibilityRole={tone === 'error' ? 'alert' : undefined}>
      <IconSymbol name={icon} size={16} color={color} />
      <Text style={[st.noticeText, { color: c.text }]}>{text}</Text>
      {onRetry && retryLabel ? (
        <TouchableOpacity onPress={onRetry} accessibilityRole="button" accessibilityLabel={retryLabel} style={st.noticeBtn}>
          <Text style={[st.noticeAction, { color: c.text }]}>{retryLabel}</Text>
        </TouchableOpacity>
      ) : null}
      {onClose && closeLabel ? (
        <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel={closeLabel} style={st.noticeBtn}>
          <IconSymbol name="xmark" size={12} color={c.sub} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function Pill({ c, label, tone = 'neutral' }: { c: WorkTeamColors; label: string; tone?: 'neutral' | 'accent' | 'warn' }) {
  const bg = tone === 'accent' ? c.accentTint : tone === 'warn' ? c.red + '22' : c.subtle;
  const fg = tone === 'accent' ? c.accent : tone === 'warn' ? c.red : c.text;
  return (
    <View style={[st.pill, { backgroundColor: bg }]}>
      <Text style={[st.pillText, { color: fg }]} numberOfLines={1}>{label}</Text>
    </View>
  );
}

export function Segments<T extends string>({ c, value, options, onChange, label }: {
  c: WorkTeamColors;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (v: T) => void;
  /** Підпис групи для скрінрідера. */
  label: string;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map(opt => {
        const on = opt.value === value;
        return (
          <TouchableOpacity
            key={opt.value}
            onPress={() => onChange(opt.value)}
            accessibilityRole="radio"
            accessibilityLabel={`${label}: ${opt.label}`}
            accessibilityState={{ selected: on, checked: on }}
            style={[st.segment, { backgroundColor: on ? c.action : c.subtle }]}>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={{ color: on ? c.onAction : c.text, fontSize: 12, fontFamily: fontFamily.semibold }}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function InlineInput({ c, value, onChange, placeholder, onSubmit, email }: {
  c: WorkTeamColors;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  onSubmit?: () => void;
  email?: boolean;
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      accessibilityLabel={placeholder}
      placeholderTextColor={c.sub}
      autoCapitalize={email ? 'none' : 'sentences'}
      autoCorrect={!email}
      keyboardType={email ? 'email-address' : 'default'}
      returnKeyType="done"
      onSubmitEditing={onSubmit}
      style={[st.input, { backgroundColor: c.subtle, color: c.text }]}
    />
  );
}

export function ActionPill({ c, label, onPress, disabled, busy, icon, tone = 'primary' }: {
  c: WorkTeamColors;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
  icon?: IconSymbolName;
  tone?: 'primary' | 'soft' | 'danger';
}) {
  const off = !!disabled || !!busy;
  const bg = tone === 'primary' ? (disabled ? c.disabledBg : c.action) : c.subtle;
  const fg = tone === 'primary' ? (disabled ? c.disabledText : c.onAction) : tone === 'danger' ? c.red : c.text;
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off, busy: !!busy }}
      style={[st.actionPill, { backgroundColor: bg }]}>
      {busy ? <ActivityIndicator color={fg} size="small" /> : (
        <>
          {icon ? <IconSymbol name={icon} size={14} color={fg} /> : null}
          <Text style={{ color: fg, fontSize: 14, fontFamily: fontFamily.semibold }}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

export const workTeamStyles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 100 },
  title: { fontSize: 32, fontFamily: fontFamily.medium, letterSpacing: -0.32 },
  group: { borderRadius: radius.nested, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, minHeight: 56 },
  name: { fontSize: 16, fontFamily: fontFamily.semibold, flexShrink: 1 },
  meta: { fontSize: 13, fontFamily: fontFamily.regular },
  sectionLabel: { fontSize: 12, fontFamily: fontFamily.semibold, marginBottom: 8, marginTop: 4 },
  hint: { fontSize: 12, lineHeight: 17, fontFamily: fontFamily.regular, marginTop: 6 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  empty: { fontSize: 14, fontFamily: fontFamily.regular, textAlign: 'center', marginVertical: 12 },
});

const st = StyleSheet.create({
  notice: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: radius.nested, paddingLeft: 16, minHeight: 48, marginBottom: 12 },
  noticeText: { flex: 1, fontSize: 14, fontFamily: fontFamily.regular, paddingVertical: 12 },
  noticeAction: { fontSize: 14, fontFamily: fontFamily.semibold },
  noticeBtn: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  pill: { borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2, flexShrink: 0 },
  pillText: { fontSize: 12, fontFamily: fontFamily.semibold },
  segment: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, paddingHorizontal: 6 },
  input: { flex: 1, minHeight: 44, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14, fontFamily: fontFamily.regular },
  actionPill: { minHeight: 44, borderRadius: radius.pill, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
