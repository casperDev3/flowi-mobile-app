/**
 * components/health/tabs/NutritionTab.tsx — вкладка «Харчування».
 *
 * Вміст колишнього екрана `app/health-nutrition.tsx` дослівно: калорії, білок,
 * вода, нагадування і журнал їжі. Формули не чіпались — велике число й смужка
 * міряють ЗʼЇДЕНЕ проти ліміту їжі, а спалене лишається окремим числом.
 */
import React, { useState } from 'react';
import { Linking, RefreshControl, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

import { CalStat, HealthAddButton, HealthCard } from '@/components/health/HealthBits';
import { HealthEntryModal, NewEntryPayload } from '@/components/health/HealthEntryModal';
import { LoadErrorNotice, ReminderBlockedNotice } from '@/components/health/HealthNotices';
import { MetricTrend } from '@/components/health/MetricTrend';
import { HEALTH_TAB_GUTTER, useHealthTabGrid } from '@/components/health/HealthLayout';
import { ScrollHeaderSlot, useScrollHeaderScroll } from '@/components/shared/ScrollHeaderSlot';
import type { HealthTabProps } from '@/components/health/tabs/types';
import { MasonryColumns, type MasonryEntry } from '@/components/shared/MasonryColumns';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTabBarInset } from '@/hooks/use-tab-bar-inset';
import { useI18n } from '@/store/i18n';
import { isSameDay } from '@/utils/dateUtils';
import {
  ACCENT, ACCENT_CAL, ACCENT_PULSE, ACCENT_STEPS, ModalKey,
} from '@/utils/healthTheme';
import { getHealthCardColors } from '@/components/health/palette';
import { dsTokens } from '@/hooks/use-ds';
import { fontFamily } from '@/constants/theme';
import { formatKcal, formatWater } from '@/utils/uiLang';

export function NutritionTab({ h }: HealthTabProps) {
  const grid = useHealthTabGrid();
  const onHeaderScroll = useScrollHeaderScroll();
  const tabBarInset = useTabBarInset();
  const isDark = useColorScheme() === 'dark';
  const { tr, lang } = useI18n();
  const locale = lang === 'uk' ? 'uk-UA' : 'en-US';
  const c = getHealthCardColors(isDark);
  const k = dsTokens(isDark);

  const { today, goals, cal } = h;
  const [refreshing, setRefreshing] = useState(false);
  const [modal, setModal] = useState<ModalKey | null>(null);
  // ERR-10: планувальник відмовив — перемикач лишається вимкненим, а причину
  // показуємо, замість того щоб малювати «увімкнено» і мовчати.
  const [reminderBlocked, setReminderBlocked] = useState(false);

  const onRefresh = async () => { setRefreshing(true); await h.reload(); setRefreshing(false); };
  const onSubmit = (e: NewEntryPayload) => { h.addEntry(e); setModal(null); };

  const foodToday = h.entries.filter(e => e.type === 'calories' && isSameDay(new Date(e.date), new Date()));

  // Картки вкладки в порядку читання (телефон — саме так, згори вниз;
  // планшет — дві masonry-колонки без дір).
  const items: MasonryEntry[] = [
    {
      key: 'calories',
      node: (
        <HealthCard c={c} title={tr.calories} icon="flame.fill" right={<HealthAddButton onPress={() => setModal('calories')} label={tr.add} />}>
          {/* Велике число — ЗʼЇДЕНЕ, і смужка міряє теж його. Спалене сюди не
              входить: день без їжі й із 500 спаленими має показувати нуль
              зʼїдених, а не «500 / 2200». Вплив тренувань видно в залишку. */}
          <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 6 }}>
            <Text style={{ color: c.text, fontSize: 44, lineHeight: 48, fontFamily: fontFamily.light, fontVariant: ['tabular-nums'], letterSpacing: -0.88 }}>{cal.consumed}</Text>
            <Text style={{ color: c.sub, fontSize: 12, marginLeft: 4 }}>/ {formatKcal(goals.calories)}</Text>
            <View style={{ flex: 1 }} />
            <View style={[s.badge, { backgroundColor: (cal.over ? ACCENT_PULSE : ACCENT_CAL) + '29' }]}>
              <Text style={{ color: c.text, fontSize: 11, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] }}>
                {cal.over ? tr.overLimit : `${Math.round(cal.pct * 100)}%`}
              </Text>
            </View>
          </View>
          <View style={[s.track, { backgroundColor: c.track, marginBottom: 8 }]}>
            <View style={[s.fill, { backgroundColor: cal.over ? k.accent.coral : k.accent.amber, width: `${Math.round(cal.pct * 100)}%` as any }]} />
          </View>
          {/* Три незалежні числа. Підпис третього — «Залишок» (tr.calRemaining),
              рівно як у вебі (`CALORIE_STAT_LABEL.remaining`): «дефіцит» на
              тому самому числі читався як інший показник. Перевищений ліміт
              так само, як у вебі, підписаний «профіцит» — знак несе ПІДПИС, а
              не мінус у значенні. */}
          <View style={{ flexDirection: 'row', marginBottom: 10 }}>
            <CalStat label={tr.consumed} value={`${cal.consumed}`} color={ACCENT_CAL} sub={c.sub} />
            <CalStat label={tr.burned} value={`${cal.burned}`} color={ACCENT_STEPS} sub={c.sub} />
            <CalStat label={cal.remaining < 0 ? tr.surplus : tr.calRemaining} value={`${Math.abs(cal.remaining)}`}
              color={cal.remaining < 0 ? ACCENT_PULSE : ACCENT} sub={c.sub} />
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {[200, 350, 500, 700].map(kk => (
              <TouchableOpacity key={kk} onPress={() => h.addQuick('calories', kk)}
                accessibilityRole="button" accessibilityLabel={`+${formatKcal(kk)}`}
                style={[s.chip, { backgroundColor: c.dim }]}>
                <Text style={{ color: c.text, fontSize: 11, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] }}>+{formatKcal(kk)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </HealthCard>
      ),
    },
    {
      key: 'calories-trend',
      node: (
        <MetricTrend entries={h.entries} type="calories" agg="sum" color={ACCENT_CAL} goal={goals.calories}
          title={`${tr.calories} · ${tr.dynamics}`}
          format={v => formatKcal(v)} c={c} tr={tr} />
      ),
    },
    {
      key: 'protein',
      node: (
        <HealthCard c={c} title={tr.protein} icon="fork.knife">
          <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 6 }}>
            <Text style={{ color: c.text, fontSize: 44, lineHeight: 48, fontFamily: fontFamily.light, fontVariant: ['tabular-nums'], letterSpacing: -0.88 }}>{Math.round(today.protein)}</Text>
            <Text style={{ color: c.sub, fontSize: 12, marginLeft: 4 }}>/ {goals.protein} г</Text>
            <View style={{ flex: 1 }} />
            {/* Рішення 07.10: один зелений акцент розділу — фіолетовий «Білків»
                виглядав як чужий модуль (аудит iPad/iPhone). */}
            <View style={[s.badge, { backgroundColor: ACCENT + '29' }]}>
              <Text style={{ color: c.text, fontSize: 11, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] }}>{Math.round(Math.min(today.protein / goals.protein, 1) * 100)}%</Text>
            </View>
          </View>
          <View style={[s.track, { backgroundColor: c.track, marginBottom: 6 }]}>
            <View style={[s.fill, { backgroundColor: k.accent.amber, width: `${Math.round(Math.min(today.protein / goals.protein, 1) * 100)}%` as any }]} />
          </View>
          {/* Рядок лишається українським, як і був: окремого ключа під нього в
              словнику немає, а вигадувати його тут — міняти контракт i18n
              мимохідь (винесено в followups). */}
          <Text style={{ color: c.sub, fontSize: 12 }}>
            {today.protein < goals.protein ? `Залишилось ${Math.round(goals.protein - today.protein)} г білка` : 'Норму білка досягнуто'}
          </Text>
        </HealthCard>
      ),
    },
    {
      key: 'water',
      node: (
        <HealthCard c={c} title={tr.water} icon="drop.fill">
          <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 8 }}>
            <Text style={{ color: c.text, fontSize: 32, lineHeight: 36, fontFamily: fontFamily.light, fontVariant: ['tabular-nums'], letterSpacing: -0.64 }}>
              {formatWater(today.water)}
            </Text>
            <Text style={{ color: c.sub, fontSize: 11, marginLeft: 4 }}>/ {formatWater(goals.water)}</Text>
            <View style={{ flex: 1 }} />
            <Text style={{ color: c.text, fontSize: 11, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] }}>
              {today.water >= goals.water ? tr.target : `${Math.round(today.water / goals.water * 100)}%`}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 4, marginBottom: 10 }}>
            {Array.from({ length: 8 }, (_, i) => {
              const threshold = ((i + 1) / 8) * goals.water;
              return <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: today.water >= threshold ? ACCENT : c.track }} />;
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {[150, 250, 350, 500].map(ml => (
              <TouchableOpacity key={ml} onPress={() => h.addQuick('water', ml)}
                accessibilityRole="button" accessibilityLabel={`+${formatWater(ml)}`}
                style={[s.chip, { backgroundColor: c.dim }]}>
                <Text style={{ color: c.text, fontSize: 11, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] }}>+{formatWater(ml)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </HealthCard>
      ),
    },
    {
      key: 'reminders',
      node: (
        <HealthCard c={c} title={tr.reminders} icon="bell.fill">
          <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44 }}>
            <Text style={{ color: c.text, fontSize: 14, fontFamily: fontFamily.semibold, flex: 1 }}>{tr.waterReminder}</Text>
            <Switch
              value={h.reminders.water}
              disabled={!h.remindersLoaded || h.reminderBusy !== null}
              accessibilityLabel={tr.waterReminder}
              accessibilityState={{ checked: h.reminders.water, disabled: !h.remindersLoaded || h.reminderBusy !== null }}
              onValueChange={v => { void h.setReminder('water', v, tr.water, tr.waterReminder).then(ok => setReminderBlocked(v && !ok)); }}
              trackColor={{ true: k.action.primary }} />
          </View>
          {reminderBlocked && (
            <View style={{ marginTop: 8 }}>
              <ReminderBlockedNotice lang={lang} c={c} isDark={isDark}
                onOpenSettings={() => { void Linking.openSettings(); }}
                onDismiss={() => setReminderBlocked(false)} />
            </View>
          )}
        </HealthCard>
      ),
    },
  ];
  // Журнал їжі за сьогодні — одна картка з рядками, а не стос дрібних карток:
  // у masonry стос розлетівся б по колонках.
  if (foodToday.length > 0) {
    items.push({
      key: 'food-log',
      node: (
        <HealthCard c={c} title={`${tr.todayLabel} · ${tr.nutrition}`} icon="list.bullet" style={{ paddingBottom: 8 }}>
          {foodToday.map((e, i) => (
            <View key={e.id} style={[s.logRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border }]}>
              <View style={{ width: 34, height: 34, borderRadius: 999, backgroundColor: ACCENT_CAL + '20', alignItems: 'center', justifyContent: 'center' }}>
                <IconSymbol name="flame.fill" size={16} color={ACCENT_CAL} />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={{ color: c.text, fontSize: 13, fontFamily: fontFamily.semibold }}>
                  {formatKcal(e.value)}{e.protein ? ` · ${e.protein}${tr.proteinShort}` : ''}
                </Text>
                {e.note ? <Text style={{ color: c.sub, fontSize: 11, marginTop: 1 }}>{e.note}</Text> : null}
              </View>
              <Text style={{ color: c.sub, fontSize: 11 }}>
                {new Date(e.date).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          ))}
        </HealthCard>
      ),
    });
  }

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

/** HEALTH-FAB-OVERLAP: FAB (58) стоїть на tabBarInset + 20 — останній рядок мусить виїжджати над ним. */
const HEALTH_FAB_CLEARANCE = 20 + 58 + 24;

const s = StyleSheet.create({
  track:  { height: 8, borderRadius: 999, overflow: 'hidden' },
  fill:   { height: '100%', borderRadius: 999 },
  // Швидкі кнопки — нейтральні, як вторинні кнопки Фінансів: колір розділу лишається на даних.
  chip:   { flex: 1, minHeight: 44, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  badge:  { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  logRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
});
