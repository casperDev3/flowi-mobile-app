/**
 * components/tasks/WsLocalOnlySwitch.tsx — перемикач «Лише в Flowi» без
 * залежностей від сесії й навігації (worksection-2way §C4).
 *
 * Стан (`visible`/`forced`) рахує викликач через `localOnlyToggleState`:
 * форма задачі — через `WsLocalOnlyToggle` (useAuth), нотатки — зі своїм
 * id користувача (їм не можна тягнути `store/auth` і expo-router).
 */
import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { fontFamily } from '@/constants/theme';

export function WsLocalOnlySwitch({ forced, value, onChange, colors, label, hint, testID }: {
  /** Людина не зіставлена з WS — задача буде лише у Flowi, перемикач заблоковано ввімкненим. */
  forced: boolean;
  value: boolean;
  onChange: (v: boolean) => void;
  colors: { text: string; sub: string };
  label: string;
  hint: string;
  testID?: string;
}) {
  return (
    <View style={st.toggle} testID={testID}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: colors.text, fontFamily: fontFamily.semibold, fontSize: 14 }}>{label}</Text>
        <Text style={{ color: colors.sub, fontSize: 12 }}>{hint}</Text>
      </View>
      <Switch accessibilityLabel={label} accessibilityHint={hint} value={forced || value} disabled={forced} onValueChange={onChange} />
    </View>
  );
}

const st = StyleSheet.create({
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, marginTop: 12 },
});
