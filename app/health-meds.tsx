import { useAndroidBottomPad } from '@/hooks/use-android-nav-inset';
import { Redirect , useRouter } from 'expo-router';
import { medicalFeaturesEnabled } from '@/utils/storePolicy';
import React, { useEffect, useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Empty, Field } from '@/components/health/FormBits';
import { useUndoToast } from '@/components/shared/UndoToast';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useScreenView } from '@/hooks/use-screen-view';
import { cancelMedReminders, scheduleMedReminders } from '@/store/notifications';
import { loadDataResult, retryStorageRead } from '@/store/storage';
import { saveSynced } from '@/store/synced-storage';
import { useI18n } from '@/store/i18n';
import { Events, track } from '@/utils/analytics';
import { HEALTH_ACCENTS } from '@/utils/healthTheme';
import { getHealthDSColors } from '@/components/health/palette';
import { dsTokens } from '@/hooks/use-ds';
import { MEDS_KEY, Medication, genId, medAdherence, medTakenToday, parseTimes } from '@/utils/preventionUtils';
import { useWideModal } from '@/components/health/HealthLayout';
import { useContentWidth, useSheetSurface } from '@/hooks/use-content-width';
import { LoadErrorNotice, ReminderBlockedNotice, useSheetScreenMinHeight } from '@/components/health/HealthNotices';
import { fontFamily } from '@/constants/theme';
import { useGlassStyles } from '@/components/finance/finPalette';
import { BentoCard, OverlayMaterial, KpiCounter, MeshBackground, PageHeader, SegmentedProgress } from '@/components/ds';

const ACC = HEALTH_ACCENTS.prevention;

export default function MedsScreenGate() {
  // Google Play: медичні розділи на Android сховано (див. utils/storePolicy.ts).
  if (!medicalFeaturesEnabled()) return <Redirect href="/(tabs)/health" />;
  return <MedsScreen />;
}

function MedsScreen() {
  const contentWidth = useContentWidth();
  const androidSheetPad = useAndroidBottomPad();
  const sheetSurface = useSheetSurface();
  const wm = useWideModal();
  const sheetScreenMinHeight = useSheetScreenMinHeight();
  const isDark = useColorScheme() === 'dark';
  const router = useRouter();
  const { tr, lang } = useI18n();
  const c = getHealthDSColors(isDark);
  const gs = useGlassStyles();
  const k = dsTokens(isDark);
  useScreenView('health_meds');

  const [meds, setMeds] = useState<Medication[]>([]);
  const [initialized, setInitialized] = useState(false);
  // ERR-01: поки читання провалене, initialized лишається false — автозапис
  // порожнього масиву поверх нечитаних даних заборонено.
  const [loadFailed, setLoadFailed] = useState(false);
  // ERR-10: scheduleMedReminders віддав [] — ліки збережено БЕЗ нагадувань.
  const [reminderBlocked, setReminderBlocked] = useState(false);
  const [add, setAdd] = useState(false);
  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [times, setTimes] = useState('08:00');
  // ST-HLTH-MEDS-02: той самий аркуш редагує наявні ліки (editingId != null).
  const [editingId, setEditingId] = useState<string | null>(null);
  const { show: showUndo, element: undoElement } = useUndoToast(false);
  const canCreate = name.trim().length > 0 && parseTimes(times).length > 0;

  useEffect(() => {
    loadDataResult<Medication[]>(MEDS_KEY, []).then(r => {
      if (r.ok) { setMeds(r.value); setInitialized(true); }
      else setLoadFailed(true);
    });
  }, []);

  const retryLoad = async () => {
    const r = await retryStorageRead<Medication[]>(MEDS_KEY, []);
    if (r.ok) { setMeds(r.value); setLoadFailed(false); setInitialized(true); }
  };

  useEffect(() => {
    if (!initialized) return;
    void saveSynced(MEDS_KEY, meds).catch(e => { if (__DEV__) console.warn('[meds] save failed:', e); });
  }, [meds, initialized]);

  const closeSheet = () => { setAdd(false); setEditingId(null); setName(''); setDose(''); setTimes('08:00'); };

  const openEdit = (m: Medication) => {
    setEditingId(m.id); setName(m.name); setDose(m.dose ?? ''); setTimes(m.times.join(', ')); setAdd(true);
  };

  const create = async () => {
    const t = parseTimes(times);
    if (!name.trim() || !t.length) return;
    if (editingId) {
      const prev = meds.find(m => m.id === editingId);
      if (!prev) { closeSheet(); return; }
      let notifIds = prev.notifIds ?? [];
      if (prev.active) {
        // Перепланування: старі нагадування знімаємо, нові ставимо під новий час/назву.
        await cancelMedReminders(medNotifIds(prev));
        notifIds = await scheduleMedReminders(prev.id, t, name.trim(), tr.takeNow);
        setReminderBlocked(notifIds.length === 0);
      }
      setMeds(p => p.map(m => m.id === editingId ? { ...m, name: name.trim(), dose: dose.trim() || undefined, times: t, notifIds } : m));
      closeSheet();
      return;
    }
    const id = genId();
    // ERR-10: порожній масив — це відмова планувальника (вимкнені сповіщення
    // або не дано дозвіл), а не «нагадувань не просили». Раніше він мовчки
    // лягав у запис, і ліки виглядали як такі, що дзвонитимуть о 08:00.
    const notifIds = await scheduleMedReminders(id, t, name.trim(), tr.takeNow);
    setReminderBlocked(notifIds.length === 0);
    const med: Medication = {
      id, name: name.trim(), dose: dose.trim() || undefined, times: t,
      startDate: new Date().toISOString(), active: true, log: [], notifIds, createdAt: new Date().toISOString(),
    };
    setMeds(p => [med, ...p]);
    track(Events.PreventionReminderSet, { times: t.length });
    closeSheet();
  };

  const take = (id: string) => {
    const stamp = new Date().toISOString();
    setMeds(p => p.map(m => m.id === id ? { ...m, log: [...m.log, { date: stamp, takenAt: stamp }] } : m));
    const med = meds.find(m => m.id === id);
    // ST-HLTH-MEDS-02: помилковий «Прийнято» знімається з тосту — прибираємо саме цей запис логу.
    showUndo(`${tr.taken}: ${med?.name ?? ''}`, () => {
      setMeds(p => p.map(m => m.id === id ? { ...m, log: m.log.filter(l => l.takenAt !== stamp) } : m));
    });
  };

  // Скасовуємо за ДЕТЕРМІНОВАНИМИ id, а не лише за m.notifIds: поле локальне
  // для пристрою і після синку з іншого пристрою його може не бути взагалі,
  // тоді як нотифікація в ОС стоїть і далі дзвонить (DI-05).
  const medNotifIds = (m: Medication) => (m.notifIds?.length ? m.notifIds : m.times.map((_, i) => `med_${m.id}_${i}`));

  const removeNow = async (m: Medication) => { await cancelMedReminders(medNotifIds(m)); setMeds(p => p.filter(x => x.id !== m.id)); };

  // HEALTH-MEDS-DELETE: видалення стирає й лог дотримання — лише після підтвердження.
  const remove = (m: Medication) => {
    Alert.alert(tr.deletePermanently, m.name, [
      { text: tr.cancel, style: 'cancel' },
      { text: tr.delete, style: 'destructive', onPress: () => { void removeNow(m); } },
    ]);
  };

  const toggleActive = async (m: Medication) => {
    if (m.active) {
      await cancelMedReminders(medNotifIds(m));
      setMeds(p => p.map(x => x.id === m.id ? { ...x, active: false, notifIds: [] } : x));
    } else {
      const ids = await scheduleMedReminders(m.id, m.times, m.name, tr.takeNow);
      // ERR-10: «активне» без жодного запланованого нагадування — обіцянка,
      // якої застосунок не виконає; кажемо це вголос.
      setReminderBlocked(ids.length === 0);
      setMeds(p => p.map(x => x.id === m.id ? { ...x, active: true, notifIds: ids } : x));
    }
  };

  const activeMeds = meds.filter(m => m.active);
  const dosesTotal = activeMeds.reduce((n, m) => n + m.times.length, 0);
  const dosesTaken = activeMeds.reduce((n, m) => n + Math.min(medTakenToday(m), m.times.length), 0);

  return (
    // NAT-14: formSheet не дає кореню визначеної висоти — без minHeight
    // `flex: 1` схлопується до висоти вмісту, і низ аркуша лишається прозорим.
    <View style={{ flex: 1, minHeight: sheetScreenMinHeight }}>
      <MeshBackground />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={tr.back} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <IconSymbol name="xmark" size={18} color={c.text} />
          </TouchableOpacity>
          <Text style={[s.title, { color: c.text, flex: 1, marginLeft: 8 }]}>{tr.meds}</Text>
          <TouchableOpacity onPress={() => setAdd(true)} accessibilityRole="button" accessibilityLabel={tr.add} style={[s.addBtn, { backgroundColor: k.action.primary }]}>
            <IconSymbol name="plus" size={18} color={k.text.onAction} />
          </TouchableOpacity>
        </View>

        {/* Omni: KPI — активні ліки й прийоми на сьогодні. */}
        {initialized && meds.length > 0 ? (
          <PageHeader
            bleed={20}
            style={{ paddingHorizontal: 20, paddingBottom: 8 }}
            kpis={
              <>
                <KpiCounter value={activeMeds.length} label={tr.medActive} />
                {dosesTotal > 0 ? <KpiCounter value={`${dosesTaken}/${dosesTotal}`} label={tr.taken} /> : null}
              </>
            }
          />
        ) : null}

        <ScrollView contentContainerStyle={[contentWidth, { paddingHorizontal: 16, paddingBottom: 100 }]} showsVerticalScrollIndicator={false}>
          {loadFailed && <LoadErrorNotice lang={lang} c={c} isDark={isDark} onRetry={retryLoad} />}
          {reminderBlocked && (
            <ReminderBlockedNotice lang={lang} c={c} isDark={isDark}
              onOpenSettings={() => { void Linking.openSettings(); }}
              onDismiss={() => setReminderBlocked(false)} />
          )}
          {loadFailed ? null : meds.length === 0 ? (
            <Empty c={c} text={tr.medsSub} />
          ) : meds.map(m => {
            const taken = medTakenToday(m); const total = m.times.length; const done = taken >= total;
            return (
              // Omni (DS v2.2): суцільна BentoCard; прийоми дня — сегментний прогрес.
              <BentoCard key={m.id} compact style={[s.card, { opacity: m.active ? 1 : 0.5 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 38, height: 38, borderRadius: 999, backgroundColor: ACC + '20', alignItems: 'center', justifyContent: 'center' }}>
                    <IconSymbol name="pills.fill" size={18} color={ACC} />
                  </View>
                  <TouchableOpacity style={{ flex: 1, marginLeft: 10 }} onPress={() => openEdit(m)}
                    accessibilityRole="button" accessibilityLabel={`${tr.edit}: ${m.name}`}>
                    <Text style={{ color: c.text, fontSize: 15, fontFamily: fontFamily.semibold }}>{m.name}</Text>
                    <Text style={{ color: c.sub, fontSize: 12, marginTop: 2 }}>
                      {m.dose ? `${m.dose} · ` : ''}{m.times.join(', ')} · {tr.adherence} {medAdherence(m)}%
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => remove(m)} accessibilityRole="button" accessibilityLabel={`${tr.delete}: ${m.name}`} style={s.removeBtn}>
                    <IconSymbol name="trash" size={16} color={c.sub} />
                  </TouchableOpacity>
                </View>
                {total > 0 ? (
                  <SegmentedProgress value={taken / total} segments={Math.min(15, Math.max(total, 1))} height={8}
                    accessibilityLabel={`${m.name}: ${tr.taken} ${taken}/${total}`} style={{ marginTop: 12 }} />
                ) : null}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 8 }}>
                  <Text style={{ color: c.sub, fontSize: 12, flex: 1 }}>{tr.taken}: {taken}/{total}</Text>
                  <TouchableOpacity onPress={() => toggleActive(m)} style={[s.smallBtn, { backgroundColor: c.dim }]}>
                    <Text style={{ color: c.text, fontSize: 12, fontFamily: fontFamily.semibold }}>{m.active ? tr.medActive : tr.finished}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => take(m.id)} disabled={done || !m.active}
                    style={[s.takeBtn, { backgroundColor: done ? c.dim : m.active ? k.action.primary : k.state.disabledBg }]}>
                    <IconSymbol name={done ? 'checkmark' : 'plus'} size={14} color={done ? k.status.success : m.active ? k.text.onAction : k.state.disabledText} />
                    <Text style={{ color: done ? c.text : m.active ? k.text.onAction : k.state.disabledText, fontSize: 13, fontFamily: fontFamily.semibold, marginLeft: 4 }}>{done ? tr.taken : tr.takeNow}</Text>
                  </TouchableOpacity>
                </View>
              </BentoCard>
            );
          })}
        </ScrollView>
      </SafeAreaView>
      {undoElement}

      <Modal visible={add} transparent animationType="fade" statusBarTranslucent onRequestClose={closeSheet}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <Pressable accessible={false} style={[s.overlay, wm.overlay]} onPress={closeSheet}>
            <Pressable onPress={e => e.stopPropagation()} style={[s.sheetWrap, wm.column, androidSheetPad]} accessible={false} accessibilityViewIsModal importantForAccessibility="yes">
              <View style={[s.sheet, sheetSurface, { ...gs.strong }]}>
                {/* Брудне скло (Layout System v2.4): аркуш поверх вмісту не просвічує. */}
                <OverlayMaterial isDark={isDark} radius={24} />
                <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <Text style={[s.sheetTitle, { color: c.text }]}>{editingId ? tr.edit : tr.addMed}</Text>
                <Field label={tr.medName} value={name} onChange={setName} placeholder="Вітамін D" autoFocus c={c} />
                <Field label={tr.medDose} value={dose} onChange={setDose} placeholder="2000 МО" c={c} />
                <Field label={tr.medTimes} value={times} onChange={setTimes} placeholder="08:00, 20:00" c={c} />
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 20 }}>
                  <TouchableOpacity onPress={closeSheet} style={[s.btn, { ...gs.subtle, flex: 1 }]}>
                    <Text style={{ color: k.action.secondaryText, fontFamily: fontFamily.semibold }}>{tr.cancel}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity disabled={!canCreate} accessibilityState={{ disabled: !canCreate }} onPress={create} style={[s.btn, { flex: 2, backgroundColor: canCreate ? k.action.primary : k.state.disabledBg }]}>
                    <Text style={{ color: canCreate ? k.text.onAction : k.state.disabledText, fontFamily: fontFamily.semibold }}>{tr.save}</Text>
                  </TouchableOpacity>
                </View>
                </ScrollView>
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  header:    { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 10 },
  title:     { fontSize: 32, fontFamily: fontFamily.medium, letterSpacing: -0.32 },
  addBtn:    { width: 44, height: 44, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  card:      { marginBottom: 12 },
  // 44×44 — мінімальна ціль дотику (раніше 23pt + hitSlop).
  removeBtn: { width: 44, height: 44, marginRight: -12, alignItems: 'center', justifyContent: 'center' },
  smallBtn:  { borderRadius: 999, minHeight: 36, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 6 },
  takeBtn:   { flexDirection: 'row', alignItems: 'center', borderRadius: 999, minHeight: 36, paddingHorizontal: 16, paddingVertical: 6 },
  overlay:   { flex: 1, backgroundColor: 'rgba(17,17,19,0.40)' /* surface.overlay */, justifyContent: 'flex-end' },
  sheetWrap: { paddingHorizontal: 12, paddingBottom: Platform.OS === 'ios' ? 34 : 16, flexShrink: 1 },
  // Стеля висоти — числом із useSheetSurface(); відсоток тут не працював
  // (батько має height:auto), і кнопка «Зберегти» лишалась за краєм вікна.
  sheet:     { borderRadius: 24, padding: 24 },
  sheetTitle:{ fontSize: 20, fontFamily: fontFamily.semibold, marginBottom: 6 },
  btn:       { minHeight: 48, paddingVertical: 14, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
});
