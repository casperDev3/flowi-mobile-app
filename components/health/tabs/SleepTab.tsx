/**
 * components/health/tabs/SleepTab.tsx — вкладка «Сон».
 *
 * Тривалість ночі, якість сну і динаміка — колишній `app/health-sleep.tsx`.
 *
 * ПУЛЬС СПОКОЮ тепер справжній: з Apple Health / Health Connect приходить
 * окремий тип `pulse_rest` (останній семпл доби), і картка показує саме його.
 * Середній пульс за добу (`pulse`) лишається поруч і підписаний як середній —
 * «55 уранці» і денне середнє більше не плутаються.
 *
 * ЯКІСТЬ СНУ рахується з фаз (глибокий / REM / пробудження, `sleepQuality` у
 * utils/healthUtils.ts; та сама формула у вебі). Якщо джерело фаз не дало,
 * оцінка чесно підписана «за тривалістю». Бейдж тривалості (420/360 хв)
 * лишається окремо — якість його не заміняє.
 */
import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { HealthAddButton, HealthCard } from '@/components/health/HealthBits';
import { HealthEntryModal, NewEntryPayload } from '@/components/health/HealthEntryModal';
import { LoadErrorNotice } from '@/components/health/HealthNotices';
import { MetricTrend } from '@/components/health/MetricTrend';
import { MiniBarChart } from '@/components/health/MiniBarChart';
import { HEALTH_TAB_GUTTER, useHealthTabGrid, HEALTH_FAB_CLEARANCE } from '@/components/health/HealthLayout';
import { ScrollHeaderSlot, useScrollHeaderScroll } from '@/components/shared/ScrollHeaderSlot';
import type { HealthTabProps } from '@/components/health/tabs/types';
import { MasonryColumns, type MasonryEntry } from '@/components/shared/MasonryColumns';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTabBarInset } from '@/hooks/use-tab-bar-inset';
import { useI18n } from '@/store/i18n';
import {
  ACCENT_MOOD, ACCENT_PULSE, ACCENT_SLEEP, ModalKey, fmtSleep,
} from '@/utils/healthTheme';
import { getHealthCardColors } from '@/components/health/palette';
import { dsTokens } from '@/hooks/use-ds';
import { fontFamily } from '@/constants/theme';

export function SleepTab({ h }: HealthTabProps) {
  const grid = useHealthTabGrid();
  const onHeaderScroll = useScrollHeaderScroll();
  const tabBarInset = useTabBarInset();
  const isDark = useColorScheme() === 'dark';
  const { tr, lang } = useI18n();
  const c = getHealthCardColors(isDark);
  const k = dsTokens(isDark);

  const { today, goals } = h;
  const [refreshing, setRefreshing] = useState(false);
  const [modal, setModal] = useState<ModalKey | null>(null);

  const onRefresh = async () => { setRefreshing(true); await h.reload(); setRefreshing(false); };
  const onSubmit = (e: NewEntryPayload) => { h.addEntry(e); setModal(null); };
  const labels = h.last7.map(d => tr.weekdays[d.getDay() === 0 ? 6 : d.getDay() - 1]);

  const sleep = today.sleep;
  const sleepColor = sleep ? (sleep >= 420 ? ACCENT_SLEEP : sleep >= 360 ? ACCENT_MOOD : ACCENT_PULSE) : c.sub;
  const sleepLabel = sleep ? (sleep >= 420 ? tr.goodSleep : sleep >= 360 ? tr.littleLess : tr.notEnough) : '';

  const night = today.sleepNight;
  const quality = today.sleepQuality;
  const qualityColor = quality ? (quality.score >= 80 ? ACCENT_SLEEP : quality.score >= 60 ? ACCENT_MOOD : ACCENT_PULSE) : c.sub;
  const phases = night && night.deep != null
    ? [
      { key: 'deep', label: tr.hautoSleepDeep, value: night.deep, color: '#4F46E5' },
      { key: 'rem', label: tr.hautoSleepRem, value: night.rem ?? 0, color: '#8B5CF6' },
      { key: 'light', label: tr.hautoSleepLight, value: night.light ?? 0, color: '#A5B4FC' },
      { key: 'awake', label: tr.hautoSleepAwake, value: night.awake ?? 0, color: ACCENT_MOOD },
    ]
    : null;
  const phaseTotal = phases ? phases.reduce((sum, p) => sum + p.value, 0) : 0;

  // Звідки число пульсу спокою: з джерела телефона або з ручного запису.
  const restNote = h.hk.label
    ? tr.hautoPulseRestNote.replace('{source}', h.hk.label)
    : tr.hautoPulseRestNoteManual;

  const items: MasonryEntry[] = [
    {
      key: 'sleep',
      node: (
        <HealthCard c={c} title={tr.sleep} icon="moon.fill" right={<HealthAddButton onPress={() => setModal('sleep')} label={tr.add} />}>
          {sleep ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                <Text style={{ color: c.text, fontSize: 44, lineHeight: 48, fontFamily: fontFamily.light, fontVariant: ['tabular-nums'], letterSpacing: -0.88, flex: 1 }}>{fmtSleep(sleep)}</Text>
                <View style={[s.badge, { backgroundColor: sleepColor + '29' }]}>
                  <Text style={{ color: c.text, fontSize: 11, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] }}>{sleepLabel}</Text>
                </View>
              </View>
              <View style={[s.track, { backgroundColor: c.track, marginBottom: 8 }]}>
                <View style={[s.fill, { backgroundColor: k.accent.amber, width: `${Math.round(Math.min(sleep / goals.sleep, 1) * 100)}%` as any }]} />
              </View>
              <MiniBarChart values={h.charts.sleep} color={ACCENT_SLEEP} height={40} />
              <View style={{ flexDirection: 'row', marginTop: 4 }}>
                {labels.map((l, i) => <Text key={i} style={{ flex: 1, textAlign: 'center', color: c.sub, fontSize: 11, fontFamily: fontFamily.medium, fontVariant: ['tabular-nums'] }}>{l}</Text>)}
              </View>
            </>
          ) : (
            <TouchableOpacity onPress={() => setModal('sleep')} accessibilityRole="button" accessibilityLabel={tr.recordSleep}
              style={[s.empty, { backgroundColor: c.dim }]}>
              <IconSymbol name="moon.fill" size={18} color={c.sub} />
              <Text style={{ color: c.sub, fontSize: 13, fontFamily: fontFamily.semibold, marginLeft: 8, flex: 1 }}>{tr.recordSleep}</Text>
              <IconSymbol name="plus" size={14} color={c.sub} />
            </TouchableOpacity>
          )}
        </HealthCard>
      ),
    },
    {
      key: 'sleep-trend',
      node: (
        <MetricTrend entries={h.entries} type="sleep" agg="avg" color={ACCENT_SLEEP} goal={goals.sleep}
          title={`${tr.sleep} · ${tr.dynamics}`}
          format={v => fmtSleep(Math.round(v))} c={c} tr={tr} />
      ),
    },
  ];
  // Якість сну — з фаз, або «за тривалістю», коли фаз немає.
  if (quality) {
    items.push({
      key: 'quality',
      node: (
        <HealthCard c={c} title={tr.hautoSleepQuality} icon="sparkles">
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text style={{ color: c.text, fontSize: 44, lineHeight: 48, fontFamily: fontFamily.light, fontVariant: ['tabular-nums'], letterSpacing: -0.88 }}>{quality.score}</Text>
            <Text style={{ color: c.sub, fontSize: 12, marginLeft: 4, flex: 1 }}>/ 100</Text>
            <View style={[s.badge, { backgroundColor: qualityColor + '29' }]}>
              <Text style={{ color: c.text, fontSize: 11, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] }}>
                {quality.byDurationOnly ? tr.hautoSleepQualityByDuration : tr.hautoSleepQualityByPhases}
              </Text>
            </View>
          </View>
          {phases && phaseTotal > 0 ? (
            <>
              <View style={[s.stack, { backgroundColor: c.track }]}
                accessibilityLabel={`${tr.hautoSleepPhases}: ${phases.map(p => `${p.label} ${fmtSleep(p.value)}`).join(', ')}`}>
                {phases.map(p => p.value > 0 ? (
                  <View key={p.key} style={{ flex: p.value, backgroundColor: p.color }} />
                ) : null)}
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8, gap: 10 }}>
                {phases.map(p => (
                  <View key={p.key} style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: p.color, marginRight: 4 }} />
                    <Text style={{ color: c.sub, fontSize: 11 }}>{p.label} · {fmtSleep(p.value)}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <Text style={{ color: c.sub, fontSize: 11, marginTop: 6 }}>{tr.hautoSleepNoPhases}</Text>
          )}
        </HealthCard>
      ),
    });
  }
  // Пульс спокою — справжній (pulse_rest); середній за добу — поруч, підписаний як середній.
  items.push({
    key: 'pulse-rest',
    node: (
      <HealthCard c={c} title={tr.hautoPulseRest} icon="waveform.path.ecg">
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text style={{ color: c.text, fontSize: 44, lineHeight: 48, fontFamily: fontFamily.light, fontVariant: ['tabular-nums'], letterSpacing: -0.88 }}>{today.pulseRest ?? '—'}</Text>
          <Text style={{ color: c.sub, fontSize: 12, marginLeft: 4 }}>{tr.hautoBpm}</Text>
        </View>
        <Text style={{ color: c.sub, fontSize: 11, marginTop: 6 }}>
          {today.pulseRest == null ? tr.hautoPulseRestEmpty : restNote}
        </Text>
        {today.pulse != null && (
          <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 10 }}>
            <Text style={{ color: c.sub, fontSize: 12, fontFamily: fontFamily.semibold, flex: 1 }}>{tr.hautoPulseAvg}</Text>
            <Text style={{ color: c.text, fontSize: 15, fontFamily: fontFamily.semibold }}>{today.pulse}</Text>
            <Text style={{ color: c.sub, fontSize: 11, marginLeft: 4 }}>{tr.hautoBpm}</Text>
          </View>
        )}
      </HealthCard>
    ),
  });

  return (
    <>
      <ScrollView
        contentContainerStyle={[grid.contentStyle, { paddingBottom: tabBarInset + HEALTH_FAB_CLEARANCE }]}
        showsVerticalScrollIndicator={false}
        // Телефон (11.2026): заголовок розділу гортається з вмістом вкладки.
        onScroll={onHeaderScroll}
        scrollEventThrottle={16}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.sub} />}>
        <ScrollHeaderSlot insetX={HEALTH_TAB_GUTTER} />

        {/* ERR-01: сховище віддало помилку — це НЕ «записів немає». */}
        {h.loadFailed && <LoadErrorNotice lang={lang} c={c} isDark={isDark} onRetry={() => { void h.retryLoad(); }} />}

        <MasonryColumns items={items} columnCount={grid.columnCount} columnGap={12} />
      </ScrollView>

      <HealthEntryModal modalKey={modal} onClose={() => setModal(null)} onSubmit={onSubmit} isDark={isDark} tr={tr} />
    </>
  );
}

const s = StyleSheet.create({
  track:  { height: 8, borderRadius: 999, overflow: 'hidden' },
  fill:   { height: '100%', borderRadius: 999 },
  badge:  { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  stack:  { height: 10, borderRadius: 5, overflow: 'hidden', flexDirection: 'row', marginTop: 10 },
  empty:  { flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 16, minHeight: 44 },
});
