/**
 * components/shared/AppHeader.tsx — глобальна шапка Omni (DS v2.2).
 *
 * Будується НА ScreenHeader (верхній інсет у JS, стеля Dynamic Type для
 * заголовка, «Назад»/крихти) — лише додає Omni-набір кнопок:
 *
 *   Телефон (compact): рядок [☰ шухляда] ……… [пошук] [дії] [🔔] [аватар], під
 *     ним — великий заголовок (з «Назад», якщо є) і, навпроти нього праворуч,
 *     бургер меню розділу (`titleMenu`, 11.2026). Перемикачів режиму/вигляду
 *     в шапці телефона немає — вони пункти меню розділу.
 *     ☰ відкриває сайдбар-шухляду (SidebarDrawer) з усіма модулями;
 *     аватар — меню акаунта (AccountSheet).
 *   Планшет (не compact): рядок інструментів над заголовком —
 *     [пошук (якщо екран дав onSearch)] ……… [таймер] [дії] [🔔] [аватар + ім'я]
 *     сайдбар уже на екрані, тож ☰ немає; під рядком — заголовок сторінки
 *     (H1) і підзаголовок; KPI — праворуч від H1 (expanded) або рядком під ним.
 *
 * Кнопки (11.2026) — прості іконки без кружків, обідків і скла (HeaderButton);
 * аватар — просто кружок з ініціалами. Ціль дотику кожної кнопки ≥ 44
 * (36 + HEADER_BUTTON_HIT_SLOP).
 *
 * Прокрутка (телефон, 11.2026): екран-вкладка ділить шапку на дві частини —
 *   <AppHeader {...p} part="toolbar" scrolled={scrolled} />  — нерухома смуга
 *     кнопок над прокруткою (scroll-edge тло лише коли вміст заїхав під неї);
 *   <AppHeader {...p} part="body" insetX={gutter} />          — заголовок,
 *     бургер, KPI й фільтри першим елементом прокрутки (гортаються з вмістом).
 * На планшеті part="toolbar" малює всю шапку як раніше, part="body" — нічого.
 * Стан прокрутки — useHeaderScroll() (hooks/use-header-scroll.ts).
 */
import { useRouter, type Href } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/ds/AvatarStack';
import { PageHeader } from '@/components/ds/PageHeader';
import { NotificationBadge } from '@/components/notifications/NotificationBadge';
import { AccountSheet } from '@/components/shared/AccountSheet';
import { HEADER_BUTTON_HIT_SLOP, HeaderButton, ScreenHeader, type ScreenBack } from '@/components/shared/ScreenHeader';
import { SidebarDrawer } from '@/components/shared/SidebarDrawer';
import { TitleMenuButton, type TitleMenuConfig } from '@/components/shared/TitleMenu';
import { ViewModeSwitch } from '@/components/layout-zones/ViewModeSwitch';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { fontFamily, radius } from '@/constants/theme';
import { useDS } from '@/hooks/use-ds';
import { useResponsive } from '@/hooks/use-responsive';
import { useTopInset } from '@/hooks/use-top-inset';
import type { ZoneView } from '@/hooks/use-zone-state';
import { useAuth } from '@/store/auth';
import { useI18n } from '@/store/i18n';
import { useTimerContext } from '@/store/timer-context';

export type AppHeaderProps = {
  title: string;
  /** Рядок над заголовком (привітання на «Сьогодні»). */
  eyebrow?: React.ReactNode;
  /** Однорядковий підзаголовок під заголовком (Omni: «Welcome back…»). */
  subtitle?: string;
  /**
   * Додаткові кнопки в рядку інструментів (перед дзвіником), напр. SyncBadge.
   * Дії РОЗДІЛУ (колишнє «⋯», історія, налаштування розділу) — у `titleMenu`;
   * перемикачі режиму/вигляду сюди не ставимо (рішення власника 01.11.2026).
   */
  actions?: React.ReactNode;
  /**
   * Бургер (☰, 44×44) праворуч у рядку великого заголовка — меню дій розділу.
   * `items` — меню малює шапка (поповер на OverlaySurface); `onPress` —
   * відкрити наявне меню екрана. Див. components/shared/TitleMenu.tsx.
   */
  titleMenu?: TitleMenuConfig;
  /** Кнопка ☰ (шухляда сайдбара) на телефоні. За замовч. — так. */
  showMenu?: boolean;
  /** Поле пошуку в рядку інструментів планшета (лише якщо екран має пошук). */
  onSearch?: () => void;
  searchLabel?: string;
  back?: ScreenBack;
  titleStyle?: StyleProp<TextStyle>;
  /**
   * KPI-лічильники (<KpiCounter/> × 2–3). Телефон — горизонтальна стрічка під
   * заголовком; планшет у ландшафті (expanded) — праворуч від H1 у рядку
   * заголовка, як в Omni; medium — рядком під заголовком.
   */
  kpis?: React.ReactNode;
  /** Під заголовком: SectionTabs тощо. */
  children?: React.ReactNode;
  paddingBottom?: number;
  /**
   * Layout System v2.4: перемикач «Список / Колонки» розділу. Планшет —
   * у тонкій смузі інструментів поруч із пошуком (рішення 03); телефон —
   * не тут, а внизу шухляди ☰ (SidebarDrawer, через useZoneState).
   */
  viewSwitch?: { value: ZoneView; onChange: (v: ZoneView) => void };
  /**
   * Розбиття шапки для прокрутки (телефон, 11.2026) — див. шапку файлу.
   * Без `part` — уся шапка нерухомо, як раніше (стек-екрани).
   */
  part?: 'toolbar' | 'body';
  /** part="toolbar": вміст уже заїхав під смугу — показати scroll-edge тло. */
  scrolled?: boolean;
  /**
   * part="body": горизонтальний відступ, який уже дав контейнер прокрутки
   * (paddingHorizontal списку) — шапка компенсує його, щоб лишитись на своїх
   * полях, а стрічка KPI — від краю до краю.
   */
  insetX?: number;
};

function BellButton() {
  const { t } = useDS();
  const { tr } = useI18n();
  const router = useRouter();
  return (
    <HeaderButton onPress={() => router.push('/notifications' as Href)} accessibilityLabel={tr.notifications} style={st.target}>
      <IconSymbol name="bell" size={24} color={t.text.primary} />
      <NotificationBadge variant="dot" style={st.bellDot} />
    </HeaderButton>
  );
}

/** Активні таймери (планшет): pill з лічильником → «Час». Без таймерів — нічого. */
function TimerPill() {
  const { t, g } = useDS();
  const { tr } = useI18n();
  const router = useRouter();
  const { activeTimers } = useTimerContext();
  if (activeTimers.length === 0) return null;
  const a = g.accent.amber;
  return (
    <Pressable
      onPress={() => router.push('/(tabs)/time' as Href)}
      accessibilityRole="button"
      accessibilityLabel={`${tr.activeTimers}: ${activeTimers.length}`}
      hitSlop={HEADER_BUTTON_HIT_SLOP}
      style={({ pressed }) => [st.timer, { backgroundColor: a.tint, opacity: pressed ? 0.7 : 1 }]}>
      <IconSymbol name="timer" size={16} color={a.ink} />
      <Text style={[st.timerText, { color: t.text.primary }]}>{activeTimers.length}</Text>
    </Pressable>
  );
}

/**
 * Телефон: верхній відступ прокрутки над part="body" — ОДИН на всі розділи.
 * Колись кожна вкладка мала свій (0/4/8/12), і великий заголовок стрибав на
 * 4–12pt при перемиканні вкладок і підрозділів Фінансів (аудит 2026-12-22).
 */
export const HEADER_BODY_TOP = 8;

export function AppHeader({
  title, eyebrow, subtitle, kpis, actions, showMenu = true, onSearch, searchLabel,
  back, titleStyle, children, paddingBottom, viewSwitch, titleMenu, part, scrolled = false, insetX = 0,
}: AppHeaderProps) {
  const { t, g, reduceTransparency } = useDS();
  const { tr } = useI18n();
  const { user } = useAuth();
  const { isCompact, isExpanded } = useResponsive();
  const insets = useSafeAreaInsets();
  const topInset = useTopInset();
  // Поля ScreenHeader (20 + бічний інсет) — стрічка KPI на телефоні їде від краю до краю.
  const sidePad = 20 + Math.max(insets.left, insets.right);
  // KPI праворуч від H1 — лише коли САМА шапка досить широка. Вікно тут
  // не мірило: на iPad-портреті й у колонці поруч із панеллю деталей
  // (Фінанси, Завдання) три великі числа стискали H1 до «Неділя, 1 листопа…»
  // або витісняли його зовсім. Вужча шапка — KPI рядком під H1.
  const [headerW, setHeaderW] = useState(0);
  const kpisInRow = !isCompact && isExpanded && headerW >= KPI_ROW_MIN_WIDTH;
  const [drawer, setDrawer] = useState(false);
  const [account, setAccount] = useState(false);
  const displayName = user ? (user.name || user.email) : tr.settingsHub.profileGuest;

  const avatarButton = (withName: boolean) => (
    <Pressable
      onPress={() => setAccount(true)}
      accessibilityRole="button"
      accessibilityLabel={`${tr.accountManage}: ${displayName}`}
      hitSlop={HEADER_BUTTON_HIT_SLOP}
      // 11.2026: без пігулки-скла й обідка — аватар (кружок з ініціалами) і,
      // на планшеті, ім'я поруч простим текстом.
      style={({ pressed }) => [withName ? st.accountPill : st.target, { opacity: pressed ? 0.7 : 1 }]}>
      {user ? (
        <Avatar person={{ id: user.id, name: displayName }} size={36} ringColor="transparent" />
      ) : (
        <View style={[st.guest, { backgroundColor: t.surface.subtle }]}>
          <IconSymbol name="person.fill" size={16} color={t.text.secondary} />
        </View>
      )}
      {withName ? (
        <>
          <Text numberOfLines={1} style={[st.accountName, { color: t.text.primary }]}>{displayName}</Text>
          <IconSymbol name="chevron.down" size={12} color={t.text.secondary} />
        </>
      ) : null}
    </Pressable>
  );

  const sheets = (
    <>
      <AccountSheet visible={account} onClose={() => setAccount(false)} />
      {isCompact ? <SidebarDrawer visible={drawer} onClose={() => setDrawer(false)} /> : null}
    </>
  );

  const kpiBlock = kpis && !kpisInRow ? <PageHeader kpis={kpis} bleed={isCompact ? sidePad : 0} /> : null;
  const titleMenuButton = titleMenu ? <TitleMenuButton menu={titleMenu} title={title} /> : null;

  const below = (subtitle || children || kpiBlock) ? (
    <View style={{ gap: 16 }}>
      {subtitle ? <Text numberOfLines={2} style={[st.subtitle, { color: t.text.secondary }]}>{subtitle}</Text> : null}
      {kpiBlock}
      {children}
    </View>
  ) : null;

  if (isCompact) {
    /*
     * Телефон — два рядки, як рядок інструментів Omni на планшеті:
     *   [☰] ……………… [дії] [🔔] [аватар]
     *   [‹] Великий заголовок (на всю ширину)
     * В одному рядку з 4–5 кнопками заголовок лишався з ~90pt і різався
     * до «Кале…»/«Здоро…» навіть на 390pt.
     */
    const compactToolbar = (
      <View style={st.toolbar}>
        {showMenu && !back ? (
          <HeaderButton onPress={() => setDrawer(true)} accessibilityLabel={tr.navSidebarExpand} style={st.target}>
            <IconSymbol name="sidebar.left" size={24} color={t.text.primary} />
          </HeaderButton>
        ) : null}
        <View style={{ flex: 1 }} />
        <View style={st.toolbarRight}>
          {/* Layout System v2.4: телефон — [☰] заголовок [пошук]. */}
          {onSearch ? (
            <HeaderButton onPress={onSearch} accessibilityLabel={searchLabel ?? tr.searchPlaceholder} style={st.target}>
              <IconSymbol name="magnifyingglass" size={22} color={t.text.primary} />
            </HeaderButton>
          ) : null}
          {actions}
          <BellButton />
          {avatarButton(false)}
        </View>
      </View>
    );
    if (part === 'toolbar') {
      // Нерухома тонка смуга кнопок. Заголовок і все під ним — у прокрутці
      // (part="body"). Тло — лише коли вміст заїхав під смугу (scroll-edge),
      // щоб текст не «бився» об кнопки; «Зменшити прозорість» — суцільне.
      return (
        <>
          <View
            testID="app-header-toolbar"
            style={[
              st.fixedBar,
              { paddingTop: topInset + 8, paddingHorizontal: sidePad },
              scrolled ? {
                backgroundColor: reduceTransparency ? t.surface.card : g.surfaceStrong,
                borderBottomColor: t.border.hairline,
              } : null,
            ]}>
            {compactToolbar}
          </View>
          {sheets}
        </>
      );
    }
    if (part === 'body') {
      return (
        <View testID="app-header-body" style={insetX ? { marginHorizontal: -insetX } : null}>
          <ScreenHeader
            title={title}
            color={t.text.primary}
            eyebrow={eyebrow}
            back={back}
            titleStyle={titleStyle}
            paddingTop={4}
            paddingBottom={paddingBottom}
            // Без бургера рядок заголовка був 38pt, з бургером — 44 (заголовок
            // центрується), і H1 сидів на 3pt вище на Налаштуваннях/Часі, ніж
            // на Завданнях/Фінансах. Розпірка тримає рядок 44 завжди.
            actions={titleMenuButton ?? <View style={st.titleStrut} />}>
            {below}
          </ScreenHeader>
        </View>
      );
    }
    return (
      <>
        <ScreenHeader
          title={title}
          color={t.text.primary}
          eyebrow={eyebrow}
          back={back}
          titleStyle={titleStyle}
          paddingBottom={paddingBottom}
          toolbar={compactToolbar}
          actions={titleMenuButton ?? undefined}>
          {below}
        </ScreenHeader>
        {sheets}
      </>
    );
  }

  // Планшет: шапка не ділиться — part="toolbar" малює її цілком, "body" — нічого.
  if (part === 'body') return null;

  // Вузька головна зона (iPad у портреті з відкритою панеллю деталей): рядок
  // інструментів не переноситься, тож спершу ховаємо ім'я в акаунт-пілюлі,
  // далі — підписи перемикача Список/Колонки (лишаються іконки з a11y-підписами).
  // Інакше пілюля вилазила під панель деталей.
  const roomyToolbar = headerW === 0 || headerW >= 640;
  const tightToolbar = headerW > 0 && headerW < 480;
  const toolbar = (
    <View style={st.toolbar}>
      {onSearch ? (
        <Pressable
          onPress={onSearch}
          accessibilityRole="search"
          accessibilityLabel={searchLabel ?? tr.searchPlaceholder}
          style={({ pressed }) => [
            st.search,
            { backgroundColor: reduceTransparency ? t.surface.card : g.surfaceStrong, borderColor: g.rim, opacity: pressed ? 0.8 : 1 },
          ]}>
          <IconSymbol name="magnifyingglass" size={16} color={t.text.secondary} />
          <Text numberOfLines={1} style={[st.searchText, { color: t.text.secondary }]}>{searchLabel ?? tr.searchPlaceholder}</Text>
        </Pressable>
      ) : <View style={{ flex: 1 }} />}
      {viewSwitch ? (
        <ViewModeSwitch value={viewSwitch.value} onChange={viewSwitch.onChange} compact={tightToolbar} testID="header-view-switch" />
      ) : null}
      <View style={st.toolbarRight}>
        <TimerPill />
        {actions}
        <BellButton />
        {avatarButton(roomyToolbar)}
      </View>
    </View>
  );

  return (
    <>
      <View onLayout={e => setHeaderW(Math.round(e.nativeEvent.layout.width))}>
      <ScreenHeader
        title={title}
        color={t.text.primary}
        eyebrow={eyebrow}
        back={back}
        titleStyle={titleStyle}
        paddingBottom={paddingBottom}
        toolbar={toolbar}
        actions={(kpisInRow && kpis) || titleMenuButton ? (
          <View style={st.titleRight}>
            {kpisInRow && kpis ? <View style={st.kpiRow}>{kpis}</View> : null}
            {titleMenuButton}
          </View>
        ) : undefined}>
        {below}
      </ScreenHeader>
      </View>
      {sheets}
    </>
  );
}

/** Ширина шапки, з якої KPI стають праворуч від H1 (H1 ~260 + 3 KPI ~560). */
const KPI_ROW_MIN_WIDTH = 860;

const st = StyleSheet.create({
  // Лічильники — підпис під числом (KpiCounter), тож вирівнювання по верху.
  kpiRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 28 },
  titleRight: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  titleStrut: { width: 0, height: 44 },
  bellDot: { position: 'absolute', top: 8, right: 8 },
  // HEADER-44: ціль кожної кнопки шапки — сама рамка 44×44, а не 36 + hitSlop
  // (hitSlop не виходить за межі смуги, тож давав ті самі 36–40). Проміжок 8
  // між кнопками лишає 4pt hitSlop сусідів без перекриття.
  target: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  toolbar: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  // Нерухома смуга кнопок телефона: 36 + 8 знизу; hairline прозора, доки
  // вміст не заїхав під смугу (тоді — border.hairline).
  fixedBar: { paddingBottom: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'transparent' },
  toolbarRight: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 },
  search: {
    flex: 1, maxWidth: 360, minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth,
  },
  searchText: { flex: 1, fontSize: 14, fontFamily: fontFamily.regular },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, paddingHorizontal: 14, borderRadius: radius.pill },
  timerText: { fontSize: 13, fontFamily: fontFamily.semibold, fontVariant: ['tabular-nums'] },
  accountPill: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, maxWidth: 220 },
  accountName: { fontSize: 13, fontFamily: fontFamily.semibold, flexShrink: 1 },
  guest: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  subtitle: { fontSize: 14, lineHeight: 20, fontFamily: fontFamily.regular },
});
