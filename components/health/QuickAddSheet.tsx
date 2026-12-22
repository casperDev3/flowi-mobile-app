import { useAndroidBottomPad } from '@/hooks/use-android-nav-inset';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';

import { useWideModal } from '@/components/health/HealthLayout';
import { IconSymbol } from '@/components/ui/icon-symbol';
import {
  ACCENT, ACCENT_CAL, ACCENT_PULSE, ACCENT_SLEEP, ACCENT_STEPS, ACCENT_WEIGHT,
} from '@/utils/healthTheme';
import { getHealthDSColors } from '@/components/health/palette';
import { fontFamily } from '@/constants/theme';
import { dsTokens } from '@/hooks/use-ds';
import { EntryType, HealthEntry } from '@/utils/healthUtils';
import { isSameDay } from '@/utils/dateUtils';
import { useSheetSurface } from '@/hooks/use-content-width';
import { useGlassStyles } from '@/components/finance/finPalette';
import { OverlayMaterial } from '@/components/ds';
import { unitLabel } from '@/utils/uiLang';

export interface QuickRecord { type: EntryType; value: number; }

interface Field { type: EntryType; labelKey: string; unit: string; color: string; icon: string; mul?: number; }

const FIELDS: Field[] = [
  { type: 'water',    labelKey: 'water',    unit: 'мл',  color: ACCENT,        icon: 'drop.fill' },
  { type: 'calories', labelKey: 'calories', unit: 'ккал', color: ACCENT_CAL,    icon: 'flame.fill' },
  { type: 'steps',    labelKey: 'steps',    unit: 'кр',  color: ACCENT_STEPS,  icon: 'figure.walk' },
  { type: 'weight',   labelKey: 'weight',   unit: 'кг',  color: ACCENT_WEIGHT, icon: 'scalemass.fill' },
  { type: 'pulse',    labelKey: 'pulse',    unit: 'уд',  color: ACCENT_PULSE,  icon: 'waveform.path.ecg' },
  { type: 'sleep',    labelKey: 'sleep',    unit: 'год', color: ACCENT_SLEEP,  icon: 'moon.fill', mul: 60 },
];

/** Дата запису: сьогодні/вчора в поточний час (новий запис) або той самий час доби (правка). */
function shiftToDay(base: Date, offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  d.setHours(base.getHours(), base.getMinutes(), base.getSeconds(), base.getMilliseconds());
  return d.toISOString();
}

export function QuickAddSheet({ visible, onClose, onSubmit, isDark, tr, editEntry, onUpdate }: {
  visible: boolean;
  onClose: () => void;
  /** ST-HLTH-ENTRY-01: `date` (ISO) — коли обрано «Вчора». */
  onSubmit: (records: QuickRecord[], date?: string) => void;
  isDark: boolean;
  tr: any;
  /** Правка наявного запису: аркуш показує лише його поле, вже заповнене. */
  editEntry?: HealthEntry | null;
  onUpdate?: (id: string, value: number, date: string) => void;
}) {
  const c = getHealthDSColors(isDark);
  const gs = useGlassStyles();
  const androidSheetPad = useAndroidBottomPad();
  const k = dsTokens(isDark);
  const sheetSurface = useSheetSurface();
  const wm = useWideModal();
  const [vals, setVals] = useState<Record<string, string>>({});
  // 0 — сьогодні, 1 — вчора, null — лишити дату запису як є (правка давнього запису).
  const [dayOffset, setDayOffset] = useState<0 | 1 | null>(0);
  const editField = editEntry ? FIELDS.find(f => f.type === editEntry.type) : undefined;
  const fields = editField ? [editField] : FIELDS;
  const canSave = fields.some(field => {
    const value = parseFloat((vals[field.type] ?? '').replace(',', '.'));
    return Number.isFinite(value) && value > 0;
  });

  useEffect(() => {
    if (!visible) return;
    if (editEntry && editField) {
      const d = new Date(editEntry.date);
      const y = new Date(); y.setDate(y.getDate() - 1);
      setDayOffset(isSameDay(d, new Date()) ? 0 : isSameDay(d, y) ? 1 : null);
      setVals({ [editField.type]: String(+(editEntry.value / (editField.mul ?? 1)).toFixed(2)) });
    } else {
      setDayOffset(0);
      setVals({});
    }
  }, [visible, editEntry, editField]);

  const save = () => {
    const records: QuickRecord[] = [];
    fields.forEach(f => {
      const v = parseFloat((vals[f.type] ?? '').replace(',', '.'));
      if (!isNaN(v) && v > 0) records.push({ type: f.type, value: Math.round(v * (f.mul ?? 1)) });
    });
    if (!records.length) return;
    if (editEntry && onUpdate) {
      const date = dayOffset === null ? editEntry.date : shiftToDay(new Date(editEntry.date), dayOffset);
      onUpdate(editEntry.id, records[0].value, date);
    } else {
      onSubmit(records, dayOffset ? shiftToDay(new Date(), dayOffset) : undefined);
    }
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <Pressable accessible={false} style={[s.overlay, wm.overlay]} onPress={onClose}>
          <Pressable
            onPress={e => e.stopPropagation()}
            style={[s.sheetWrap, wm.column, androidSheetPad]}
            accessible={false}
            accessibilityViewIsModal
            importantForAccessibility="yes"
          >
            <View style={[s.sheet, sheetSurface, { ...gs.strong }]}>
              {/* Брудне скло (Layout System v2.4): аркуш поверх вмісту не просвічує. */}
              <OverlayMaterial isDark={isDark} radius={24} />
              <View style={s.handleRow}>
                <View style={{ flex: 1 }} />
                <View style={[s.handle, { backgroundColor: c.border }]} />
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel={tr.cancel} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <IconSymbol name="xmark" size={18} color={c.sub} />
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={[s.title, { color: c.text }]}>{editEntry ? tr.edit : tr.bodyEntryTitle}</Text>
              {/* ST-HLTH-ENTRY-01: запис заднім числом — «Сьогодні / Вчора». */}
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }} accessibilityRole="radiogroup">
                {([0, 1] as const).map(off => {
                  const on = dayOffset === off;
                  return (
                    <TouchableOpacity key={off} onPress={() => setDayOffset(off)}
                      accessibilityRole="radio" accessibilityState={{ selected: on }}
                      style={[s.dayChip, { backgroundColor: on ? k.action.primary : c.dim }]}>
                      <Text style={{ color: on ? k.text.onAction : c.text, fontSize: 13, fontFamily: fontFamily.semibold }}>
                        {off === 0 ? tr.today : tr.yesterday}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ maxHeight: 380 }}>
                {fields.map(f => (
                  <View key={f.type} style={[s.row, { borderColor: c.border }]}>
                    <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: f.color + '20', alignItems: 'center', justifyContent: 'center' }}>
                      <IconSymbol name={f.icon as any} size={16} color={f.color} />
                    </View>
                    <Text style={{ color: c.text, fontSize: 14, fontFamily: fontFamily.medium, flex: 1, marginLeft: 10 }}>{tr[f.labelKey]}</Text>
                    <TextInput
                      accessibilityLabel={`${tr[f.labelKey]}, ${unitLabel(f.unit)}`}
                      value={vals[f.type] ?? ''}
                      onChangeText={t => setVals(p => ({ ...p, [f.type]: t }))}
                      keyboardType="decimal-pad"
                      placeholder="—" placeholderTextColor={k.text.muted}
                      style={{ width: 96, minHeight: 44, color: c.text, fontSize: 24, fontFamily: fontFamily.light, fontVariant: ['tabular-nums'], letterSpacing: -0.48, textAlign: 'right', paddingVertical: 8 }}
                    />
                    <Text style={{ color: c.sub, fontSize: 12, fontFamily: fontFamily.regular, minWidth: 28, textAlign: 'right' }}>{unitLabel(f.unit)}</Text>
                  </View>
                ))}
              </ScrollView>

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
                <TouchableOpacity accessibilityRole="button" onPress={onClose} style={[s.btn, { ...gs.subtle, flex: 1 }]}>
                  <Text style={{ color: k.action.secondaryText, fontFamily: fontFamily.semibold }}>{tr.cancel}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !canSave }}
                  disabled={!canSave}
                  onPress={save}
                  style={[s.btn, { flex: 2, backgroundColor: canSave ? k.action.primary : k.state.disabledBg }]}
                >
                  <Text style={{ color: canSave ? k.text.onAction : k.state.disabledText, fontFamily: fontFamily.semibold }}>{tr.save}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay:   { flex: 1, backgroundColor: 'rgba(17,17,19,0.40)' /* surface.overlay */, justifyContent: 'flex-end' },
  sheetWrap: { paddingHorizontal: 12, paddingBottom: Platform.OS === 'ios' ? 34 : 16, flexShrink: 1 },
  // Стеля висоти — числом із useSheetSurface(); відсоток від батька з
  // height:auto не рахується і обмеження просто зникає (NAT-01).
  sheet:     { borderRadius: 24, padding: 24 },
  handleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  handle:    { width: 36, height: 4, borderRadius: 2 },
  title:     { fontSize: 20, fontFamily: fontFamily.semibold, marginBottom: 10 },
  row:       { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 10 },
  dayChip:   { minHeight: 44, paddingHorizontal: 18, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  btn:          { minHeight: 48, paddingVertical: 14, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
});
