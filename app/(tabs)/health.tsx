import { Atlas } from '@/constants/atlas';
import { medicalFeaturesEnabled } from '@/utils/storePolicy';
import { OverlayMaterial } from '@/components/ds/OverlayMaterial';
import { fontFamily } from '@/constants/theme';
/**
 * app/(tabs)/health.tsx — розділ «Здоровʼя» однією сторінкою з вкладками.
 *
 * Було: хаб із дев'ятьма плитками, вісім окремих екранів `app/health-*.tsx` і
 * ще три пункти сайдбара («Зведення здоровʼя», «Профіль здоровʼя»,
 * «Профілактика»). Один розділ жив у чотирьох місцях меню, а щоб порівняти сон
 * із кроками, треба було двічі повернутись назад через хаб.
 *
 * Стало: один пункт меню й шість вкладок — Огляд · Харчування · Активність і
 * тренування · Сон · Тіло і вітальні · Профілактика. Старі маршрути лишились
 * живими редиректами (`app/health-summary.tsx` і решта), бо на них ведуть
 * нагадування, закладки й нотифікації.
 *
 * Профіль і джерела даних (Apple Health) — НЕ вкладка, а налаштування розділу
 * у бургер-меню (☰) навпроти заголовка: туди ходять раз на місяць, а вкладка коштує стільки ж місця,
 * скільки щоденна.
 *
 * Тренування лишились ОКРЕМИМ розділом: це майбутній модуль із групами й
 * програмами, тож вкладка «Активність і тренування» показує їхнє зведення і
 * веде туди, а не втягує його в себе.
 */
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { HealthTabBar, type HealthTabId, healthTabBarLayout, parseHealthTab } from '@/components/health/HealthTabs';
import { QuickAddSheet, QuickRecord } from '@/components/health/QuickAddSheet';
import { ActivityTab } from '@/components/health/tabs/ActivityTab';
import { BodyTab } from '@/components/health/tabs/BodyTab';
import { NutritionTab } from '@/components/health/tabs/NutritionTab';
import { OverviewTab } from '@/components/health/tabs/OverviewTab';
import { PreventionTab } from '@/components/health/tabs/PreventionTab';
import { SleepTab } from '@/components/health/tabs/SleepTab';
import { MonthPicker } from '@/components/shared/MonthPicker';
import { afterModalExit } from '@/components/finance/sheetHandoff';
// Верхній інсет рахує ScreenHeader усередині AppHeader (useTopInset у JS).
import { AppHeader } from '@/components/shared/AppHeader';
import { ScrollHeaderProvider } from '@/components/shared/ScrollHeaderSlot';
import { useHeaderScroll } from '@/hooks/use-header-scroll';
import type { TitleMenuItem } from '@/components/shared/TitleMenu';
import { SheetModal } from '@/components/shared/SheetModal';
import { useUndoToast } from '@/components/shared/UndoToast';
import { haptic } from '@/utils/haptics';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { sheetSurfaceStyle } from '@/hooks/use-content-width';
import { useDSTheme } from '@/components/shared/useDSTheme';
import { useHealthEntries } from '@/hooks/use-health-entries';
import { useResponsive, useScreenWidth } from '@/hooks/use-responsive';
import { useScreenView } from '@/hooks/use-screen-view';
import { useTabBarInset } from '@/hooks/use-tab-bar-inset';
import { useI18n } from '@/store/i18n';
import { loadData } from '@/store/storage';
import { isSameDay } from '@/utils/dateUtils';
import {
  ACCENT, ACCENT_CAL, ACCENT_MOOD, ACCENT_PULSE, ACCENT_SLEEP, ACCENT_STEPS, ACCENT_WEIGHT,
  type HealthColors, fmtSleep, getHealthColors,
} from '@/utils/healthTheme';
import { type EntryType, HealthEntry, getMonthEntries, isDerivedAutoId } from '@/utils/healthUtils';
import { KpiCounter, MeshBackground } from '@/components/ds';
import { glassOf, glassRim } from '@/components/shared/dsTheme';
import { AccentIcon } from '@/components/shared/GlassBits';
import { formatKcal, formatSteps, formatWater, unitLabel } from '@/utils/uiLang';

export default function HealthHubScreen() {
  const tabBarInset = useTabBarInset();
  const headerScroll = useHeaderScroll();
  const resetHeaderScroll = headerScroll.reset;
  // Layout System v2.4 (стор. 08/09): головна дія «додати» — плаваюча «+» у
  // правому нижньому куті на ВСІХ розмірах, як у Задачах і Фінансах (шапка
  // планшета — тонка смуга без кнопки створення).
  const { isWide } = useResponsive();
  // Смуга вкладок: на планшеті — шість в один ряд без прокрутки (рішення 07.10).
  const tabBarLayout = healthTabBarLayout(useScreenWidth(), isWide);
  // DS v2: canvas без градієнта; головна дія — pill/коло action.primary.
  const { t, isDark } = useDSTheme();
  const router = useRouter();
  const { tr, lang } = useI18n();
  const locale = lang === 'uk' ? 'uk-UA' : 'en-US';
  const c = getHealthColors(isDark);

  /**
   * Вкладка живе у стані, а параметр адреси лише СТАВИТЬ її.
   *
   * Так працюють обидва входи: тап по смузі перемикає миттєво й не залежить
   * від навігатора, а глибоке посилання (`?tab=sleep` із нагадування або з
   * редиректу старого маршруту) доїжджає ефектом нижче.
   */
  const { tab: tabParam } = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<HealthTabId>(() => parseHealthTab(tabParam));
  useEffect(() => {
    if (tabParam === undefined) return;
    setTab(parseHealthTab(tabParam));
  }, [tabParam]);

  useScreenView(`health_${tab}`);

  const hRaw = useHealthEntries();
  // HEALTH-QUICK-UNDO: швидкі чипи вкладок (+вода, +кк, +кроки) пишуть миттєво —
  // відгук і «Скасувати» дає ОДИН тост розділу. Він тут, а не у вкладці, щоб
  // FAB можна було сховати, поки тост на екрані (інакше «+» лежить на «Скасувати»).
  const { show: showUndo, element: undoElement, visible: undoVisible } = useUndoToast(true);
  const quickUnit = (type: EntryType, value: number) =>
    type === 'water' ? `+${value} мл` : type === 'calories' ? `+${value} кк` : `+${value.toLocaleString()}`;
  const h = {
    ...hRaw,
    addQuick: (type: EntryType, value: number): string => {
      const id = hRaw.addQuick(type, value);
      haptic.light();
      showUndo(`${quickUnit(type, value)} ${tr.uxHealthQuickAdded}`, () => hRaw.removeEntry(id));
      return id;
    },
  };

  const [historyOpen, setHistoryOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [activeMonth, setActiveMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });

  // Лічильник «на сьогодні» для бейджа вкладки Профілактики (невипиті ліки).
  const [medsDue, setMedsDue] = useState(0);
  const loadMedsDue = useCallback(async () => {
    if (!medicalFeaturesEnabled()) { setMedsDue(0); return; }
    const meds = await loadData<any[]>('health_meds', []);
    const today = new Date();
    let due = 0;
    meds.forEach(m => {
      if (!m.active) return;
      const takenToday = (m.log ?? []).filter((l: any) => isSameDay(new Date(l.date), today)).length;
      due += Math.max(0, (m.times?.length ?? 0) - takenToday);
    });
    setMedsDue(due);
  }, []);
  useEffect(() => { void loadMedsDue(); }, [loadMedsDue, tab]);
  // ST-HLTH-BADGE-01: повернення з «Ліків» (Stack-екран) — перерахувати бейдж.
  useFocusEffect(useCallback(() => { void loadMedsDue(); }, [loadMedsDue]));

  // ST-HLTH-ENTRY-01: тап по рядку журналу — той самий аркуш, вже заповнений.
  const [editEntry, setEditEntry] = useState<HealthEntry | null>(null);
  const closeQuick = () => { setQuickOpen(false); setEditEntry(null); };
  const onQuickSubmit = (records: QuickRecord[], date?: string) => records.forEach(r => h.addEntry({ type: r.type, value: r.value }, date));
  const onQuickUpdate = (id: string, value: number, date: string) => h.updateEntry(id, { value, date });
  const openEditEntry = (entry: HealthEntry) => {
    setHistoryOpen(false);
    afterModalExit(() => { setEditEntry(entry); setQuickOpen(true); });
  };

  // ─── KPI дня (Omni: великі тонкі числа в шапці) ─────────────────────────────
  // Ті самі h.today / h.cal, що й кільця «Огляду»; до першого читання — нічого
  // (нулі до завантаження збрехали б). Тап відкриває вкладку метрики.
  const kpis = h.initialized ? (
    <>
      <KpiCounter value={h.cal.consumed} label={tr.calories} onPress={() => setTab('nutrition')} />
      <KpiCounter
        value={formatSteps(h.today.steps)}
        label={tr.steps}
        onPress={() => setTab('activity')}
      />
      <KpiCounter value={h.today.sleep ? fmtSleep(h.today.sleep) : '—'} label={tr.sleep} onPress={() => setTab('sleep')} />
    </>
  ) : (
    // До першого читання — «—» на тих самих місцях: без рядка KPI шапка
    // вставляла його по приходу даних і вкладка стрибала вниз.
    <>
      <KpiCounter value="—" label={tr.calories} />
      <KpiCounter value="—" label={tr.steps} />
      <KpiCounter value="—" label={tr.sleep} />
    </>
  );

  /**
   * Бургер (☰) навпроти заголовка (11.2026, рішення власника): «Історія» й
   * налаштування розділу — пункти меню, а не окремі кнопки в рядку
   * інструментів. Журнал — теж модалка, тож відкриваємо його лише після того,
   * як поповер меню зник (NAT-02, див. sheetHandoff).
   */
  const titleMenuItems = useMemo<TitleMenuItem[]>(() => [
    {
      key: 'history',
      label: tr.history,
      icon: 'clock.arrow.circlepath',
      testID: 'health-menu-history',
      onPress: () => afterModalExit(() => setHistoryOpen(true)),
    },
    {
      key: 'profile',
      // ST-HLTH-MENU-01: пункт веде в профіль — так і підписаний.
      label: tr.healthProfile,
      icon: 'person.crop.circle',
      testID: 'health-menu-settings',
      onPress: () => router.push('/health-profile'),
    },
  ], [tr.history, tr.healthProfile, router]);

  const headerProps = {
    title: tr.health,
    kpis,
    titleMenu: { items: titleMenuItems },
    children: <HealthTabBar value={tab} onChange={setTab} tr={tr} c={c} preventionBadge={medsDue} layout={tabBarLayout} />,
  };
  // Нова вкладка — новий список, що починається згори.
  useEffect(() => { resetHeaderScroll(); }, [tab, resetHeaderScroll]);
  const renderHeaderBody = (insetX: number) => <AppHeader {...headerProps} part="body" insetX={insetX} />;

  return (
    <View style={{ flex: 1 }}>
      <MeshBackground />
      <View style={{ flex: 1 }}>

        {/* Omni: глобальна шапка (☰ · дзвіник · акаунт) + KPI дня; навпроти
            заголовка — бургер дій розділу; під ним — pill-вкладки розділу.
            Телефон (11.2026): нерухома лише смуга кнопок; заголовок, KPI й
            вкладки — першим елементом прокрутки кожної вкладки (ScrollHeaderSlot). */}
        <AppHeader {...headerProps} part="toolbar" scrolled={headerScroll.scrolled} />

        <ScrollHeaderProvider render={renderHeaderBody} onScrollY={headerScroll.onScrollY}>
          {tab === 'overview'   && <OverviewTab h={h} />}
          {tab === 'nutrition'  && <NutritionTab h={h} />}
          {tab === 'activity'   && <ActivityTab h={h} />}
          {tab === 'sleep'      && <SleepTab h={h} />}
          {tab === 'body'       && <BodyTab h={h} />}
          {tab === 'prevention' && <PreventionTab h={h} />}
        </ScrollHeaderProvider>
      </View>

      {/* FAB → нижній попап швидкого вводу */}
      {/* L5: інсет із useTabBarInset() — він додає висоту ActiveTimersBar,
          коли йде хоч один таймер. Зашите 108 ховало нижню третину кнопки
          під панеллю таймерів, і тап потрапляв у панель. */}
      {/* HEALTH-FAB-OVERLAP: вкладки дають вмісту низ tabBarInset + FAB-зазор
          (HEALTH_FAB_CLEARANCE у Nutrition/ActivityTab), щоб «+» не накривав перемикачі. */}
      {!undoVisible && (
      <View style={[s.fabContainer, { bottom: tabBarInset + 20 }]} pointerEvents="box-none">
        <TouchableOpacity onPress={() => setQuickOpen(true)} activeOpacity={0.85}
          accessibilityRole="button" accessibilityLabel={tr.add}
          style={[s.fab, { backgroundColor: t.action.primary }]}>
          {/* Суцільна кнопка без кольорового «сяйва» — як FAB Фінансів. */}
          <IconSymbol name="plus" size={26} color={t.text.onAction} />
        </TouchableOpacity>
      </View>
      )}
      {undoElement}

      <QuickAddSheet visible={quickOpen} onClose={closeQuick} onSubmit={onQuickSubmit}
        editEntry={editEntry} onUpdate={onQuickUpdate} isDark={isDark} tr={tr} />

      <HistoryModal open={historyOpen} onClose={() => setHistoryOpen(false)}
        entries={h.entries} activeMonth={activeMonth} setActiveMonth={setActiveMonth}
        onDelete={h.deleteEntry}
        onEdit={openEditEntry}
        isDark={isDark} c={c} tr={tr} locale={locale} />
    </View>
  );
}

/** Типи, які вміє редагувати QuickAddSheet; автодані не правимо — синк перезапише. */
const EDITABLE_TYPES = new Set(['water', 'calories', 'steps', 'weight', 'pulse', 'sleep']);
const isEditable = (e: HealthEntry) => EDITABLE_TYPES.has(e.type) && e.note !== '__hk__' && !isDerivedAutoId(e.id);

function HistoryModal({ open, onClose, entries, activeMonth, setActiveMonth, onDelete, onEdit, isDark: _isDark, c, tr, locale }: {
  open: boolean; onClose: () => void; entries: HealthEntry[];
  activeMonth: Date; setActiveMonth: (d: Date) => void;
  /** h.deleteEntry: автоматичний запис ще й потрапляє в тумбстоуни, щоб синк його не повернув. */
  onDelete: (id: string) => void;
  onEdit: (entry: HealthEntry) => void;
  isDark: boolean; c: HealthColors; tr: any; locale: string;
}) {
  const { height, isWide } = useResponsive();
  const sheetSurface = sheetSurfaceStyle(height);
  const now = new Date();
  const { t } = useDSTheme();
  // HEALTH-HISTORY: найновіші згори (порядок сховища після синку — довільний), без стелі в 60.
  const monthEntries = useMemo(
    () => [...getMonthEntries(entries, activeMonth)].sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [entries, activeMonth],
  );
  /*
   * Журнал — довідка «збоку» від дашборда: на планшеті він виїжджає панеллю
   * праворуч на всю висоту (SheetModal 'side'), і вкладка лишається видимою
   * зліва; на телефоні — звичайний нижній лист. Ручку й хрестик дає
   * SheetModal, тож власних тут немає.
   */
  return (
    <SheetModal visible={open} onClose={onClose} presentation="side">
          <View
            style={[s.sheet, isWide ? s.sheetSide : sheetSurface, { backgroundColor: glassOf(t).sheet, ...glassRim(t, 'strong') }]}>
            {/* Layout System v2.4: «брудне скло» — блюр + зерно під overlay-заливкою. */}
            <OverlayMaterial isDark={_isDark} />
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
              <Text style={[s.sheetTitle, { color: c.text, flex: 1 }]}>{tr.history}</Text>
              <MonthPicker month={activeMonth} onChange={setActiveMonth} months={tr.months}
                accentColor={ACCENT} textColor={c.text} subColor={c.sub} dimColor={c.dim} borderColor={c.border} />
            </View>
            <FlatList
              data={monthEntries}
              keyExtractor={e => e.id}
              showsVerticalScrollIndicator={false}
              style={isWide ? { flex: 1 } : { maxHeight: height * 0.58 }}
              contentContainerStyle={{ gap: 8, paddingBottom: 16 }}
              initialNumToRender={20}
              ListEmptyComponent={
                <View style={{ alignItems: 'center', paddingVertical: 32 }}>
                  <AccentIcon isDark={_isDark} icon="heart.fill" accent="coral" size="lg" />
                  <Text style={{ color: c.sub, fontSize: 15, marginTop: 12, fontFamily: fontFamily.semibold }}>{tr.noEntriesYet}</Text>
                </View>
              }
              renderItem={({ item: entry }) => {
                    const d = new Date(entry.date);
                    const dayStr = isSameDay(d, now) ? tr.today : d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
                    const timeStr = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
                    const cfg = getEntryCfg(entry, tr);
                    const editable = isEditable(entry);
                    return (
                      <TouchableOpacity activeOpacity={0.8} disabled={!editable} onPress={() => onEdit(entry)}
                        accessibilityRole={editable ? 'button' : undefined}
                        accessibilityLabel={editable ? `${tr.edit}: ${cfg.typeLabel} ${cfg.valueStr}` : undefined}
                        style={[s.historyCard, { backgroundColor: glassOf(t).surfaceSubtle }]}>
                        <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: cfg.color + '20', alignItems: 'center', justifyContent: 'center' }}>
                          <IconSymbol name={cfg.icon as any} size={16} color={cfg.color} />
                        </View>
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={{ color: c.text, fontSize: 14, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] }}>{cfg.valueStr}</Text>
                          {entry.note && entry.note !== '__hk__' ? <Text style={{ color: c.sub, fontSize: 11, marginTop: 1 }}>{entry.note}</Text> : null}
                          <Text style={{ color: c.sub, fontSize: 12, marginTop: 2, fontVariant: ['tabular-nums'] }}>{dayStr} · {timeStr}</Text>
                        </View>
                        <View style={[s.badge, { backgroundColor: cfg.color + '18' }]}>
                          <Text style={{ color: cfg.color, fontSize: 10, fontFamily: fontFamily.semibold }}>{cfg.typeLabel}</Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => Alert.alert(tr.tlHealthDeleteEntryTitle, tr.tlHealthDeleteEntryMsg, [
                            { text: tr.cancel, style: 'cancel' },
                            { text: tr.delete, style: 'destructive', onPress: () => onDelete(entry.id) },
                          ])}
                          accessibilityRole="button"
                          accessibilityLabel={`${tr.delete}: ${cfg.typeLabel} ${cfg.valueStr}`}
                          style={s.deleteBtn}>
                          <IconSymbol name="trash" size={16} color={c.sub} />
                        </TouchableOpacity>
                      </TouchableOpacity>
                    );
              }}
            />
          </View>
    </SheetModal>
  );
}

function getEntryCfg(entry: HealthEntry, tr: any) {
  switch (entry.type) {
    case 'water':        return { icon: 'drop.fill',         color: ACCENT,        typeLabel: tr.water,    valueStr: entry.value >= 1000 ? formatWater(entry.value) : `+${formatWater(entry.value)}` };
    case 'calories':     return { icon: 'flame.fill',        color: ACCENT_CAL,    typeLabel: tr.consumed, valueStr: `${formatKcal(entry.value)}${entry.protein ? ` · ${entry.protein}${tr.proteinShort}` : ''}` };
    case 'calories_out': return { icon: 'flame',             color: ACCENT_STEPS,  typeLabel: tr.burned,   valueStr: formatKcal(entry.value) };
    case 'weight':       return { icon: 'scalemass.fill',    color: ACCENT_WEIGHT, typeLabel: tr.weight,   valueStr: `${entry.value} ${unitLabel('кг')}` };
    case 'sleep':        return { icon: 'moon.fill',         color: ACCENT_SLEEP,  typeLabel: tr.sleep,    valueStr: fmtSleep(entry.value) };
    case 'steps':        return { icon: 'figure.walk',       color: ACCENT_STEPS,  typeLabel: tr.steps,    valueStr: `${entry.value.toLocaleString()} ${unitLabel('кр')}` };
    case 'pulse':        return { icon: 'waveform.path.ecg', color: ACCENT_PULSE,  typeLabel: tr.pulse,    valueStr: `${entry.value} ${unitLabel('уд/хв')}` };
    // Автодані (health-auto-data.md): без цих гілок записи падали в default і показували «—».
    case 'pulse_rest':   return { icon: 'heart.fill',        color: ACCENT_PULSE,  typeLabel: tr.hautoPulseRest, valueStr: `${entry.value} ${tr.hautoBpm}` };
    case 'spo2':         return { icon: 'lungs.fill',        color: ACCENT_PULSE,  typeLabel: tr.hautoSpo2,      valueStr: `${Math.round(entry.value)}%` };
    case 'distance':     return { icon: 'figure.walk',       color: ACCENT_STEPS,  typeLabel: tr.hautoDistance,  valueStr: `${Number(entry.value).toFixed(1)} ${tr.hautoKm}` };
    case 'sleep_deep':   return { icon: 'moon.fill',         color: ACCENT_SLEEP,  typeLabel: tr.hautoSleepDeep,  valueStr: fmtSleep(entry.value) };
    case 'sleep_rem':    return { icon: 'moon.fill',         color: ACCENT_SLEEP,  typeLabel: tr.hautoSleepRem,   valueStr: fmtSleep(entry.value) };
    case 'sleep_light':  return { icon: 'moon.fill',         color: ACCENT_SLEEP,  typeLabel: tr.hautoSleepLight, valueStr: fmtSleep(entry.value) };
    case 'sleep_awake':  return { icon: 'moon.fill',         color: ACCENT_SLEEP,  typeLabel: tr.hautoSleepAwake, valueStr: fmtSleep(entry.value) };
    // HEALTH-HISTORY: настрій мав підпис «—»; тепер «Настрій N/5».
    case 'mood':         return { icon: 'heart.fill',        color: ACCENT_MOOD,   typeLabel: tr.mood,     valueStr: `${tr.mood} ${entry.value}/5` };
    default:             return { icon: 'heart.fill',        color: ACCENT_MOOD,   typeLabel: '—',         valueStr: String(entry.value) };
  }
}

const s = StyleSheet.create({
  badge:        { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 },
  // 44×44 — мінімальна ціль дотику (HIG); іконка маленька, ціль — ні.
  deleteBtn:    { width: 44, height: 44, marginLeft: 4, marginRight: -8, alignItems: 'center', justifyContent: 'center' },
  historyCard:  { borderRadius: Atlas.radius.large, padding: 14, flexDirection: 'row', alignItems: 'center' },
  fabContainer: { position: 'absolute', right: 20, alignItems: 'center', justifyContent: 'center' },
  fab:          { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', shadowColor: '#111113', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 6 },
  // Стеля висоти — числом із sheetSurfaceStyle(); відсоток від батька з
  // height:auto не рахується і обмеження просто зникає (NAT-01).
  sheet:        { borderRadius: Atlas.radius.xxlarge, padding: 20, overflow: 'hidden' },
  // Бокова панель: на всю висоту, список гортається всередині.
  sheetSide:    { flex: 1, marginBottom: 12 },
  sheetTitle:   { fontSize: 20, fontFamily: fontFamily.semibold },
});
