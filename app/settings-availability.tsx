/**
 * app/settings-availability.tsx — «Моя доступність» (B37, s4-api-contract.md §7,
 * s4-b37-capacity.md §2, §8): глобальна ємність людини (годин на тиждень,
 * робочі дні) і відсутності (діапазон дат без причини).
 *
 * Редагує лише сама людина (B37-R8). Ліди бачать лише підсумок навантаження
 * в «Навантаженні» проєкту. Без кешу й синку — завжди мережа; офлайн екран
 * пише, що редагування потребує сервера, і нічого не показує як «порожнє».
 *
 * Дати відсутностей — ключі YYYY-MM-DD (локальні, без toISOString).
 */
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BentoCard, MeshBackground } from '@/components/ds';
import { ScreenHeader } from '@/components/shared/ScreenHeader';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ActionPill, InlineInput, Notice, useWorkTeamColors, workTeamStyles as ws } from '@/components/work-teams/WorkTeamBits';
import { fontFamily, radius } from '@/constants/theme';
import { useContentWidth } from '@/hooks/use-content-width';
import { ApiError, OfflineError } from '@/store/api';
import {
  addMyAbsence,
  deleteMyAbsence,
  getMyCapacity,
  listMyAbsences,
  putMyCapacity,
  type Absence,
} from '@/store/availability';
import { useI18n } from '@/store/i18n';
import type { Translations } from '@/store/translations';
import {
  absenceRangeProblem,
  formatHours,
  hoursInputToMinutes,
  ISO_WEEKDAYS,
  isValidWorkdays,
  normalizeWorkdays,
} from '@/utils/availability';
import { localDateKey } from '@/utils/dateUtils';
import { haptic } from '@/utils/haptics';
import { fillTemplate } from '@/utils/workTeamUi';

/** ISO 1..7 → коротка назва дня (Intl), або номер, якщо Intl недоступний. */
function weekdayLabel(iso: number, lang: string): string {
  // 2024-01-01 — понеділок; додаємо iso-1 днів.
  const d = new Date(2024, 0, iso);
  try {
    return d.toLocaleDateString(lang === 'en' ? 'en-US' : 'uk-UA', { weekday: 'short' });
  } catch {
    return String(iso);
  }
}

function errorText(e: unknown, tr: Translations): string {
  if (e instanceof OfflineError) return tr.availabilityOnlineOnly;
  if (e instanceof ApiError) {
    if (e.code === 'invalid_capacity') return tr.myAvailabilityInvalidHours;
    if (e.code === 'invalid_range') return tr.absenceInvalidRange;
  }
  return tr.availabilityErrGeneric;
}

export default function SettingsAvailabilityScreen() {
  const router = useRouter();
  const { tr, lang } = useI18n();
  const c = useWorkTeamColors();
  const contentWidth = useContentWidth();

  const [loaded, setLoaded] = useState(false);
  const [issue, setIssue] = useState<'offline' | 'error' | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [hours, setHours] = useState('');
  const [workdays, setWorkdays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [timezone, setTimezone] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);

  const [absences, setAbsences] = useState<Absence[]>([]);
  const [start, setStart] = useState(() => localDateKey(new Date()));
  const [end, setEnd] = useState(() => localDateKey(new Date()));
  const [note, setNote] = useState('');
  const [adding, setAdding] = useState(false);
  const [absenceError, setAbsenceError] = useState('');

  const load = useCallback(async () => {
    try {
      const [cap, list] = await Promise.all([getMyCapacity(), listMyAbsences({ from: localDateKey(new Date()) })]);
      setHours(cap.weeklyMinutes === null ? '' : formatHours(cap.weeklyMinutes, '{n}', '.'));
      setWorkdays(normalizeWorkdays(cap.workdays));
      setTimezone(cap.timezone);
      setAbsences([...list].sort((a, b) => a.startDate.localeCompare(b.startDate)));
      setIssue(null);
    } catch (e) {
      // «Не завантажилось» ≠ «нічого не вказано» — попередні значення лишаються.
      setIssue(e instanceof OfflineError ? 'offline' : 'error');
    } finally {
      setLoaded(true);
    }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const onRefresh = useCallback(() => { setRefreshing(true); load().finally(() => setRefreshing(false)); }, [load]);

  const toggleDay = (day: number) =>
    setWorkdays(prev => normalizeWorkdays(prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]));

  const saveCapacity = async () => {
    const minutes = hoursInputToMinutes(hours);
    if (minutes === null) { setNotice({ text: tr.myAvailabilityInvalidHours, tone: 'error' }); return; }
    if (!isValidWorkdays(workdays)) { setNotice({ text: tr.myAvailabilityInvalidWorkdays, tone: 'error' }); return; }
    setSaving(true); setNotice(null);
    try {
      await putMyCapacity(minutes, workdays);
      haptic.success();
      setNotice({ text: tr.myAvailabilitySaved, tone: 'success' });
    } catch (e) {
      haptic.error();
      setNotice({ text: errorText(e, tr), tone: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const addAbsence = async () => {
    const problem = absenceRangeProblem(start, end);
    if (problem) { setAbsenceError(problem === 'invalid_date' ? tr.absenceInvalidDate : tr.absenceInvalidRange); return; }
    setAdding(true); setAbsenceError('');
    try {
      await addMyAbsence(start.trim(), end.trim(), note);
      haptic.success();
      setNote('');
      void load();
    } catch (e) {
      haptic.error();
      setAbsenceError(errorText(e, tr));
    } finally {
      setAdding(false);
    }
  };

  const rangeText = (a: Absence) => (a.startDate === a.endDate ? a.startDate : `${a.startDate} – ${a.endDate}`);

  const removeAbsence = (a: Absence) => {
    Alert.alert(tr.absenceDelete, fillTemplate(tr.absenceDeleteConfirm, { range: rangeText(a) }), [
      { text: tr.cancel, style: 'cancel' },
      {
        text: tr.delete,
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await deleteMyAbsence(a.id);
              haptic.success();
              setAbsences(prev => prev.filter(x => x.id !== a.id));
            } catch (e) {
              haptic.error();
              setAbsenceError(errorText(e, tr));
            }
          })();
        },
      },
    ]);
  };

  const disabled = issue === 'offline';

  return (
    <View style={{ flex: 1 }}>
      <MeshBackground />
      <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
        <ScreenHeader
          title={tr.myAvailability}
          color={c.text}
          titleStyle={ws.title}
          back={{ onPress: () => router.back(), label: tr.back, color: c.text }}
        />
        <ScrollView
          contentContainerStyle={[ws.scroll, contentWidth, { gap: 16 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.sub} />}>
          {issue === 'offline' ? <Notice c={c} text={tr.availabilityOnlineOnly} /> : null}
          {issue === 'error' ? <Notice c={c} text={tr.availabilityLoadError} tone="error" onRetry={() => { void load(); }} retryLabel={tr.loadErrorRetry} /> : null}

          {!loaded ? <ActivityIndicator color={c.sub} style={{ marginTop: 24 }} accessibilityLabel={tr.loading} /> : (
            <>
              <BentoCard>
                <View style={st.card}>
                  <Text style={{ color: c.sub, fontSize: 14 }}>{tr.myAvailabilityHint}</Text>
                  <Text style={[st.label, { color: c.text }]}>{tr.myAvailabilityWeeklyHours}</Text>
                  <InlineInput c={c} value={hours} onChange={setHours} placeholder={tr.myAvailabilityWeeklyHours} />
                  {!hours.trim() ? <Text style={{ color: c.sub, fontSize: 13 }}>{tr.myAvailabilityNotSet}</Text> : null}
                  <Text style={[st.label, { color: c.text }]}>{tr.myAvailabilityWorkdays}</Text>
                  <View style={st.days} accessibilityRole="none">
                    {ISO_WEEKDAYS.map(day => {
                      const on = workdays.includes(day);
                      const label = weekdayLabel(day, lang);
                      return (
                        <TouchableOpacity key={day} testID={`availability-day-${day}`} onPress={() => toggleDay(day)}
                          accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={label}
                          style={[st.day, { backgroundColor: on ? c.action : c.subtle }]}>
                          <Text style={{ color: on ? c.onAction : c.text, fontFamily: fontFamily.semibold, fontSize: 13 }}>{label}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  {timezone ? <Text style={{ color: c.sub, fontSize: 13 }}>{fillTemplate(tr.myAvailabilityTimezone, { tz: timezone })}</Text> : null}
                  {notice ? <Notice c={c} text={notice.text} tone={notice.tone} onClose={() => setNotice(null)} closeLabel={tr.close} /> : null}
                  <View style={st.actions}>
                    <ActionPill c={c} label={tr.myAvailabilitySave} disabled={disabled} busy={saving} onPress={() => { void saveCapacity(); }} />
                  </View>
                </View>
              </BentoCard>

              <BentoCard>
                <View style={st.card}>
                  <Text accessibilityRole="header" style={[st.heading, { color: c.text }]}>{tr.absencesTitle}</Text>
                  <Text style={{ color: c.sub, fontSize: 14 }}>{tr.absencesHint}</Text>
                  {absences.length === 0 ? <Text style={{ color: c.sub }}>{tr.absencesEmpty}</Text> : absences.map((a, i) => (
                    <View key={a.id} style={[st.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: c.text, fontFamily: fontFamily.semibold }}>{rangeText(a)}</Text>
                        {a.note ? <Text style={{ color: c.sub, fontSize: 13 }} numberOfLines={2}>{a.note}</Text> : null}
                      </View>
                      <TouchableOpacity onPress={() => removeAbsence(a)} disabled={disabled}
                        accessibilityRole="button" accessibilityLabel={`${tr.absenceDelete} ${rangeText(a)}`} style={st.iconBtn}>
                        <IconSymbol name="trash" size={16} color={c.red} />
                      </TouchableOpacity>
                    </View>
                  ))}
                  <Text style={[st.label, { color: c.text }]}>{tr.absenceStart}</Text>
                  <InlineInput c={c} value={start} onChange={setStart} placeholder={tr.absenceStart} />
                  <Text style={[st.label, { color: c.text }]}>{tr.absenceEnd}</Text>
                  <InlineInput c={c} value={end} onChange={setEnd} placeholder={tr.absenceEnd} />
                  <InlineInput c={c} value={note} onChange={setNote} placeholder={tr.absenceNote} />
                  {absenceError ? <Notice c={c} text={absenceError} tone="error" /> : null}
                  <View style={st.actions}>
                    <ActionPill c={c} icon="plus" label={tr.absenceAdd} disabled={disabled} busy={adding} onPress={() => { void addAbsence(); }} />
                  </View>
                </View>
              </BentoCard>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const st = StyleSheet.create({
  card: { padding: 16, gap: 10 },
  heading: { fontSize: 18, fontFamily: fontFamily.semibold },
  label: { fontSize: 14, fontFamily: fontFamily.semibold, paddingTop: 4 },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  day: { minWidth: 44, minHeight: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
