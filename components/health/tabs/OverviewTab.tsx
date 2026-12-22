/**
 * components/health/tabs/OverviewTab.tsx — вкладка «Огляд».
 *
 * Зводить докупи те, що раніше стояло на двох екранах: хаб показував «сьогодні»
 * (кільця й вітальні), а `app/health-summary.tsx` — тренди за період. Ходити
 * між ними доводилось через кнопку «Динаміка», хоча дивляться на них разом:
 * «сьогодні» без тренду не каже, добре це чи погано.
 *
 * Обидві частини лишились дослівно тими самими — зокрема кільце калорій міряє
 * ЗʼЇДЕНЕ проти ліміту їжі й нічого більше, а тренди рахує buildTrend. Жодних
 * власних формул тут немає навмисно: розбіжність між «Оглядом» і вкладкою
 * розділу людина прочитала б як зіпсовані дані.
 */
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { HealthCard } from '@/components/health/HealthBits';
import { HEALTH_TAB_GUTTER, useHealthTabGrid, HEALTH_FAB_CLEARANCE } from '@/components/health/HealthLayout';
import { ScrollHeaderSlot, useScrollHeaderScroll } from '@/components/shared/ScrollHeaderSlot';
import { LoadErrorNotice } from '@/components/health/HealthNotices';
import { ChartTypeToggle, PeriodSelector, TrendChart } from '@/components/health/PeriodChart';
import { RingCell } from '@/components/health/RingCell';
import type { HealthTabProps } from '@/components/health/tabs/types';
import { MasonryColumns, type MasonryEntry } from '@/components/shared/MasonryColumns';
import { SkeletonCard } from '@/components/shared/Skeleton';
import { IconSymbol, type IconSymbolName } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTabBarInset } from '@/hooks/use-tab-bar-inset';
import { useChartType } from '@/store/chart-prefs';
import { useI18n } from '@/store/i18n';
import type { Translations } from '@/store/translations';
import { Agg, Period, buildTrend } from '@/utils/healthPeriods';
import {
  ACCENT, ACCENT_CAL, ACCENT_MOOD, ACCENT_PULSE, ACCENT_SLEEP, ACCENT_STEPS, ACCENT_WEIGHT,
  type HealthColors, fmtSleep,
} from '@/utils/healthTheme';
import { getHealthCardColors } from '@/components/health/palette';
import { dsTokens, glassTokens, useDS } from '@/hooks/use-ds';
import { EntryType, HealthEntry, getWeeklyInsights } from '@/utils/healthUtils';
import { fontFamily } from '@/constants/theme';
import { useGlassStyles } from '@/components/finance/finPalette';
import { formatDecimal, formatKcal, formatSteps, formatWater, unitLabel } from '@/utils/uiLang';

/** Omni: icon-chip шапки картки тренду — за метрикою. */
const METRIC_ICON: Partial<Record<EntryType, IconSymbolName>> = {
  calories: 'flame.fill', steps: 'figure.walk', water: 'drop.fill',
  sleep: 'moon.fill', weight: 'scalemass.fill', pulse: 'waveform.path.ecg',
};

interface Metric { type: EntryType; label: string; color: string; agg: Agg; unit: string; goal?: number }

function fmtMetric(m: Metric, v: number): string {
  if (m.unit === 'sleep') return fmtSleep(Math.round(v));
  if (m.type === 'steps') return formatSteps(v);
  if (m.type === 'water') return formatWater(v);
  if (m.type === 'weight') return `${formatDecimal(v)} ${unitLabel('кг')}`;
  return `${Math.round(v)}${m.unit ? ' ' + unitLabel(m.unit) : ''}`;
}

export function OverviewTab({ h }: HealthTabProps) {
  const grid = useHealthTabGrid();
  const onHeaderScroll = useScrollHeaderScroll();
  const tabBarInset = useTabBarInset();
  const isDark = useColorScheme() === 'dark';
  const router = useRouter();
  const { tr, lang } = useI18n();
  // Палітра й список метрик — у useMemo: SummaryCard обгорнутий у React.memo,
  // і новий обʼєкт на кожен ререндер зводив би memo нанівець, а кожна картка
  // заново перебирає всі записи через buildTrend.
  const c = useMemo(() => getHealthCardColors(isDark), [isDark]);
  const gs = useGlassStyles();
  const k = dsTokens(isDark);
  const coral = glassTokens(isDark).accent.coral;

  const { today, goals, cal, latestWeight, bmi, bmiCategory, profile } = h;
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<Period>('week');

  const reload = h.reload;
  const onRefresh = useCallback(async () => {
    setRefreshing(true); await reload(); setRefreshing(false);
  }, [reload]);

  const bmiColor = (b: number) => {
    const cat = bmiCategory(b);
    return cat === 'normal' ? ACCENT : cat === 'underweight' ? ACCENT_STEPS : cat === 'overweight' ? ACCENT_MOOD : ACCENT_PULSE;
  };

  const insights = useMemo(() => getWeeklyInsights(h.entries).slice(0, 2), [h.entries]);
  const insightLabel: Record<string, string> = { steps: tr.steps, sleep: tr.sleep, water: tr.water, calories: tr.calories };

  const metrics: Metric[] = useMemo(() => [
    { type: 'calories', label: tr.calories, color: ACCENT_CAL,    agg: 'sum', unit: 'ккал', goal: goals.calories },
    { type: 'steps',    label: tr.steps,    color: ACCENT_STEPS,  agg: 'sum', unit: '',   goal: goals.steps },
    { type: 'water',    label: tr.water,    color: ACCENT,        agg: 'sum', unit: 'мл', goal: goals.water },
    { type: 'sleep',    label: tr.sleep,    color: ACCENT_SLEEP,  agg: 'avg', unit: 'sleep' },
    { type: 'weight',   label: tr.weight,   color: ACCENT_WEIGHT, agg: 'avg', unit: 'кг' },
    { type: 'pulse',    label: tr.pulse,    color: ACCENT_PULSE,  agg: 'avg', unit: 'уд' },
  ], [tr, goals]);

  // Картка «сьогодні»: кільця + вітальні. На планшеті — на всю ширину вгорі:
  // це головне, що читають на вкладці, і чотири кільця просять простору.
  const todayCard = (
    <HealthCard c={c} title={tr.todayLabel} icon="heart.fill">
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {/* Кільце міряє ЗʼЇДЕНЕ проти ліміту їжі й нічого більше:
            спалене — окреме число, а не поправка до цього. */}
        <RingCell pct={cal.pct} color={ACCENT_CAL} label={tr.calories} value={formatKcal(cal.consumed)} />
        <RingCell pct={today.steps / goals.steps} color={ACCENT_STEPS} label={tr.steps}
          value={formatSteps(today.steps)} />
        <RingCell pct={today.water / goals.water} color={ACCENT} label={tr.water}
          value={formatWater(today.water)} />
        <RingCell pct={today.sleep ? today.sleep / goals.sleep : 0} color={ACCENT_SLEEP} label={tr.sleep}
          value={today.sleep ? fmtSleep(today.sleep) : '—'} />
      </View>
      <View style={{ flexDirection: 'row', marginTop: 14, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border }}>
        <VitalMini label={tr.weight} value={latestWeight ? `${formatDecimal(latestWeight)} ${unitLabel('кг')}` : '—'} color={ACCENT_WEIGHT} sub={c.sub} />
        <VitalMini label={tr.bmi} value={bmi ? formatDecimal(bmi) : '—'} color={bmi ? bmiColor(bmi) : c.sub} sub={c.sub} />
        <VitalMini label={tr.pulse} value={today.pulse ? `${today.pulse}` : '—'} color={ACCENT_PULSE} sub={c.sub} />
        <VitalMini label={tr.protein} value={`${Math.round(today.protein)} ${unitLabel('г')}`} color={ACCENT} sub={c.sub} />
      </View>
    </HealthCard>
  );

  // Динаміка: інсайти тижня + шість карток трендів — в masonry (дві колонки
  // на планшеті, без дір під нижчою карткою). Один селектор періоду на всі
  // шість — сенс саме в тому, що вони дивляться на один період.
  const items: MasonryEntry[] = [];
  if (insights.length > 0) {
    items.push({
      key: 'insights',
      node: (
        // Інсайти — AI-блок DS v2: м'яке лавандове тло замість білої картки.
        <HealthCard c={c} title={tr.insights} icon="sparkles" accent="lavender" variant="ai">
          {insights.map((ins, i) => {
            const up = ins.deltaPct > 0;
            const col = ins.good ? k.status.success : k.status.danger;
            return (
              <View key={ins.type} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10,
                borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth, borderTopColor: k.accent.lavender + '55' }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: col + '20', alignItems: 'center', justifyContent: 'center' }}>
                  <IconSymbol name={up ? 'arrow.up.right' : 'arrow.down.right'} size={14} color={col} />
                </View>
                <Text style={{ color: c.text, fontSize: 14, fontFamily: fontFamily.medium, marginLeft: 10, flex: 1 }}>{insightLabel[ins.type]}</Text>
                <Text style={{ color: c.text, fontSize: 14, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] }}>{up ? '+' : ''}{ins.deltaPct}%</Text>
                <Text style={{ color: c.sub, fontSize: 12, marginLeft: 6 }}>{tr.thisWeek}</Text>
              </View>
            );
          })}
        </HealthCard>
      ),
    });
  }
  metrics.forEach(m => items.push({
    key: m.type,
    node: <SummaryCard m={m} period={period} entries={h.entries} c={c} tr={tr} />,
  }));

  return (
    <ScrollView
      contentContainerStyle={[grid.contentStyle, { paddingBottom: tabBarInset + HEALTH_FAB_CLEARANCE }]}
      showsVerticalScrollIndicator={false}
      // Телефон (11.2026): заголовок розділу гортається з вмістом вкладки.
      onScroll={onHeaderScroll}
      scrollEventThrottle={16}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.sub} />}>
      <ScrollHeaderSlot insetX={HEALTH_TAB_GUTTER} />

      {/* ERR-01: якщо читання провалилось, initialized НЕ вмикається — без
          цієї гілки екран крутив би скелетони нескінченно. */}
      {h.loadFailed && <LoadErrorNotice lang={lang} c={c} isDark={isDark} onRetry={() => { void h.retryLoad(); }} />}

      {!h.initialized && !h.loadFailed && (
        <>
          <SkeletonCard style={{ marginTop: 4 }} />
          <SkeletonCard />
          <SkeletonCard />
        </>
      )}

      {/* Профіль-підказка. Веде в налаштування розділу — профіль перестав бути
          окремим пунктом меню, але саме з нього рахуються всі норми. */}
      {h.initialized && !profile && (
        <TouchableOpacity onPress={() => router.push('/health-profile')} activeOpacity={0.85}
          accessibilityRole="button" accessibilityLabel={tr.healthProfile}
          // DS v2.1: скляна картка (заливка + обідок), icon-chip — корал модуля.
          style={[gs.card, s.banner, { backgroundColor: c.card }]}>
          <View style={{ ...gs.subtle, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: coral.tint }}>
            <IconSymbol name="person.fill" size={18} color={coral.ink} />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={{ color: c.text, fontSize: 14, fontFamily: fontFamily.semibold }}>{tr.healthProfile}</Text>
            <Text style={{ color: c.sub, fontSize: 12, marginTop: 2 }}>{tr.profileHint}</Text>
          </View>
          <IconSymbol name="chevron.right" size={14} color={c.sub} />
        </TouchableOpacity>
      )}

      {todayCard}

      {/* Селектор періоду — над картками динаміки, на всю ширину. */}
      {/* Телефон: підпис над селектором (п'ять сегментів просять усю ширину);
          планшет: в один рядок, селектор не ширший за 420pt. */}
      <View style={grid.isWide ? s.periodRow : s.periodStack}>
        <Text style={[s.kicker, { color: c.text }]}>{tr.dynamics}</Text>
        <View style={grid.isWide ? { flex: 1, maxWidth: 420 } : undefined}>
          <PeriodSelector period={period} onChange={setPeriod} color={ACCENT} c={c} tr={tr} />
        </View>
      </View>

      <MasonryColumns items={items} columnCount={grid.columnCount} columnGap={12} />
    </ScrollView>
  );
}

function VitalMini({ label, value, color, sub }: { label: string; value: string; color: string; sub: string }) {
  const { t } = useDS();
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ color: t.text.primary, fontSize: 18, fontFamily: fontFamily.light, fontVariant: ['tabular-nums'], letterSpacing: -0.36 }} numberOfLines={1}>{value}</Text>
      {/* Колір метрики — тонкою позначкою під числом. */}
      <View style={{ width: 12, height: 3, borderRadius: 2, backgroundColor: color, marginTop: 4 }} />
      <Text style={{ color: sub, fontSize: 11, fontFamily: fontFamily.regular, marginTop: 4 }}>{label}</Text>
    </View>
  );
}

const SummaryCard = React.memo(function SummaryCard({ m, period, entries, c, tr }: {
  m: Metric; period: Period; entries: HealthEntry[]; c: HealthColors; tr: Translations;
}) {
  const [chartType, setChartType] = useChartType(m.type);
  const d = buildTrend(entries, m.type, period, m.agg, tr.weekdays, tr.monthsShort);
  const hasAny = d.hasData.some(Boolean);
  const headline = m.agg === 'sum' ? d.total : (d.latest ?? d.avg);
  const sub2 = m.agg === 'sum'
    ? `${tr.average}: ${fmtMetric(m, d.avg)}`
    : (d.delta != null && d.delta !== 0
        ? `${tr.dynamics}: ${d.delta > 0 ? '+' : ''}${m.type === 'weight' ? d.delta.toFixed(1) : Math.round(d.delta)}`
        : `${tr.average}: ${fmtMetric(m, d.avg)}`);

  return (
    <HealthCard c={c} title={m.label} icon={METRIC_ICON[m.type] ?? 'chart.bar.fill'} right={<>
        <Text style={{ color: c.text, fontSize: 22, fontFamily: fontFamily.light, fontVariant: ['tabular-nums'], letterSpacing: -0.44 }}>{hasAny ? fmtMetric(m, headline) : '—'}</Text>
        <ChartTypeToggle value={chartType} onChange={setChartType} color={ACCENT} c={c} tr={tr} />
      </>}>
      {hasAny ? (
        <>
          <TrendChart data={d} color={m.color} sub={c.sub} goal={m.goal} height={90} chartType={chartType} />
          <Text style={{ color: c.sub, fontSize: 12, marginTop: 6, fontVariant: ['tabular-nums'] }}>{sub2}</Text>
        </>
      ) : (
        <Text style={{ color: c.sub, fontSize: 12, paddingVertical: 16, textAlign: 'center' }}>{tr.noDataPeriod}</Text>
      )}
    </HealthCard>
  );
});

const s = StyleSheet.create({
  // Та сама типографіка, що й заголовки карток (HealthCard / Фінанси).
  kicker:    { fontSize: 16, fontFamily: fontFamily.semibold },
  periodRow:   { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4, marginBottom: 12 },
  periodStack: { gap: 8, marginTop: 4, marginBottom: 12 },
  banner:    { borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
});
