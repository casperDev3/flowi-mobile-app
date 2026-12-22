import {ThemeProvider} from '@/store/theme-context';
/**
 * app/project/[id]/_layout.tsx — оболонка простору проєкту на телефоні
 * (WORKSPACE_PROJECTS_PLAN.md §3: «телефон: нижні таби замінюються табами
 * проєкту»).
 *
 * Дзеркалить `app/(tabs)/_layout.tsx` дослівно: той самий трюк — таб-бар
 * ховається (`display:'none'`), коли `isWide`, а не сама навігація зникає,
 * бо на широкому екрані ті самі маршрути показує ProjectSidebar
 * (`app/_layout.tsx` малює його ЗАМІСТЬ NavSidebar, поки шлях лежить у
 * `/project/{id}/...`) — Tabs лишається єдиним джерелом routing і там, і там.
 *
 * Розділи для показу — `visibleProjectNavItems()` з `constants/projectNav.ts`,
 * той самий список, що читає ProjectSidebar: приховані розділи отримують
 * `href: null` (як `time` у (tabs)/_layout) — файл лишається на
 * місці, просто не показаний у таб-барі й недосяжний з нього.
 */
import { Tabs, useLocalSearchParams, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useMemo } from 'react';
import { AppState, type AppStateStatus, Platform, Text, View } from 'react-native';

import { fontFamily } from '@/constants/theme';

import { ActiveTimersBar } from '@/components/time/ActiveTimersBar';
import { HapticTab } from '@/components/haptic-tab';
import { type IconSymbolName } from '@/components/ui/icon-symbol';
import {
  TAB_BAR_BG,
  TAB_BAR_HEIGHT,
  TAB_BAR_TINT,
  TAB_LABEL_FONT_SIZE,
  TAB_LABEL_MAX_FONT_SCALE,
} from '@/constants/nav';
import {
  isProjectOverflowActive,
  PROJECT_NAV_ITEMS,
  splitProjectNav,
  visibleProjectNavItems,
} from '@/constants/projectNav';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useProject } from '@/hooks/use-project';
import { useProjectRole } from '@/hooks/use-project-role';
import { useResponsive } from '@/hooks/use-responsive';
import { useSoftSafeAreaInsets } from '@/hooks/use-soft-safe-area-insets';
import { useI18n } from '@/store/i18n';
import { enterProject, leaveProject, syncProject } from '@/store/project-sync';
import { MODULES_BY_TEMPLATE, projectModules, readableTint } from '@/utils/projectUtils';
import { GlassTabBarBackground, GlassTabIcon } from '@/components/shared/GlassTabBar';

export const unstable_settings = { initialRouteName: 'overview' };

/**
 * Підпис таба власним <Text> — дослівно той самий прийом, що в
 * `app/(tabs)/_layout.tsx`: @react-navigation вимикає масштабування підпису
 * на iOS за замовчуванням (`tabBarAllowFontScaling` → false), і повернути
 * його, лишивши стелю, можна лише власним <Text> із
 * `maxFontSizeMultiplier` (NAT-07: тут підпис був 10pt і не реагував на
 * Dynamic Type взагалі).
 *
 * Копія, а не спільна функція: та лежить усередині особистого layout і не
 * експортується, а виносити її в constants/nav.ts означало б покласти JSX у
 * маніфест.
 */
function tabLabel(label: string) {
  function TabLabel({ color }: { color: string }) {
    return (
      <Text
        numberOfLines={1}
        allowFontScaling
        maxFontSizeMultiplier={TAB_LABEL_MAX_FONT_SCALE}
        style={{ fontSize: TAB_LABEL_FONT_SIZE, fontFamily: fontFamily.semibold, marginTop: -2, textAlign: 'center', color }}>
        {label}
      </Text>
    );
  }
  return TabLabel;
}

/**
 * Іконка таба DS v2 — той самий прийом, що в `app/(tabs)/_layout.tsx`:
 * без pill (11.2026) — активна вкладка виділяється самою іконкою (колір
 * TAB_BAR_TINT.active, товща лінія), неактивна — приглушена. `forceActive` — для «Ще», поки відкритий розділ із нього
 * (навігатор тоді вважає таб не сфокусованим).
 */
function ProjectTabIcon({ name, color, focused }: { name: IconSymbolName; color: string; focused: boolean }) {
  return <GlassTabIcon name={name} color={color} focused={focused} accent="lavender" />;
}

export default function ProjectThemeLayout(){const {id}=useLocalSearchParams<{id:string}>();return <ThemeProvider key={id} storageKey={`project-theme-${id}`}><ProjectLayout/></ThemeProvider>;}
function ProjectLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const isDark = useColorScheme() === 'dark';
  const focused = useIsFocused();
  const { tr } = useI18n();
  const { isWide, width } = useResponsive();
  const pathname = usePathname();
  const { project, loading } = useProject(id);
  const role = useProjectRole(id);

  // Вхід у проєкт — одразу «нещодавній» (свічер §3: «свічер памʼятає
  // нещодавні проєкти»), незалежно від того, звідки увійшли (список, Today,
  // сам свічер) — І ОДРАЗУ обмін даними цього проєкту.
  //
  // Раніше тут був лише `addRecentProject(id)`: жодного `syncProject(id)` не
  // викликав ніхто, тож відкритий проєкт показував дані з AsyncStorage і
  // чекав або на WS-сигнал (якого могло не бути — ліміт `MAX_PROJECT_SOCKETS`
  // і список сокетів, що перебудовувався раз на 60 с), або на поллінг. Саме
  // це й виглядало як «у вкладці задач проєкту не підвантажуються актуальні
  // дані, на вебі все добре» — веб робить повний pull проєкту на вхід.
  //
  // `enterProject` заразом піднімає цьому проєкту сокет першим у черзі, а
  // `leaveProject` на виході знімає пріоритет.
  useEffect(() => {
    if (!id) return;
    void enterProject(id);
    return () => leaveProject(id);
  }, [id]);

  // Повернення з фону — ще один обмін: поки застосунок був у фоні, сокет
  // проєкту міг померти мовчки, а 60-секундний поллінг на передньому плані
  // повернеться не раніше ніж через хвилину. Той самий такт, що й у
  // особистого синку (`store/sync-engine.tsx`).
  useEffect(() => {
    if (!id) return;
    const subscription = AppState.addEventListener('change', (next: AppStateStatus) => {
      if (next === 'active') void syncProject(id);
    });
    return () => subscription.remove();
  }, [id]);

  // §9.4 «якщо користувач зараз у цьому проєкті — повернути в Особисте»:
  // спрацьовує і на добровільне видалення/вихід (locale-запис `projects`
  // прибирається одразу), і на фоновий `wipeLocalProject` при `404
  // project_not_found`/`403 not_a_member` (`store/project-sync.ts`) — обидва
  // лишають тут `project === null`. Живе в СПІЛЬНОМУ layout, а не в кожному
  // табі проєкту окремо: без цього лише Огляд показував текст «не знайдено»,
  // а решта табів і сам таб-бар лишались у «проєктному» режимі (мінор з ревʼю).
  //
  // Дебаунс — не миттєво: щойно СТВОРЕНИЙ проєкт (`app/projects.tsx` пушить
  // сюди одразу після `void mutateProjects(...)`, не чекаючи запису) на
  // перший рендер тут може ще не встигнути дійти до сховища — миттєвий
  // редірект відкидав би користувача назад в Особисте раніше, ніж запис
  // проєкту взагалі з'явиться. Зникнення `project` протягом паузи (реальне
  // видалення/вихід) скасовує таймер лише тоді, коли запис таки з'явився.
  useEffect(() => {
    if (loading || !id || project) return;
    // Не в Особисте, а до списку проєктів — туди ж веде «назад» шапки й
    // сайдбару: проєкт зник, але людина лишається в розділі «Проєкти».
    const timer = setTimeout(() => router.replace('/projects' as never), 800);
    return () => clearTimeout(timer);
  }, [loading, id, project, router]);

  const modules = project ? projectModules(project) : MODULES_BY_TEMPLATE.work;
  const visibleItems = useMemo(() => visibleProjectNavItems(modules, role), [modules, role]);

  /**
   * L2: вісім табів — стан ЗА ЗАМОВЧУВАННЯМ (шаблон `work` вмикає всі п'ять
   * опційних розділів, Огляд/Завдання/Налаштування є завжди, Бюджет
   * додається власнику). На 402pt це 50pt на кнопку, і вимір на пристрої
   * показав чотири обрізані підписи з восьми. Тому в панелі лишається
   * стільки розділів, скільки вміщується з читабельним підписом, а решта —
   * у «Ще» (`more.tsx`).
   *
   * На широкому екрані панелі немає взагалі (усі розділи показує
   * ProjectSidebar), тож там ділити нічого — беремо повний список.
   */
  const { tabs, overflow } = useMemo(
    () => (isWide ? { tabs: visibleItems, overflow: [] } : splitProjectNav(visibleItems, width)),
    [isWide, visibleItems, width],
  );
  const visibleKeys = useMemo(() => new Set(tabs.map(item => item.key)), [tabs]);

  // Таб «Ще» мусить світитись, поки відкритий БУДЬ-ЯКИЙ його розділ —
  // інакше на цих екранах жодна кнопка панелі не показує «ви тут».
  const overflowActive = isProjectOverflowActive(pathname, overflow);

  // DS v2: суцільна панель surface.card (TAB_BAR_BG), як в особистих табах.
  const tabBarBg = isDark ? TAB_BAR_BG.dark : TAB_BAR_BG.light;
  // Android (edge-to-edge): висота-число не містить системної навігації —
  // react-navigation віднімає нижній інсет ЗСЕРЕДИНИ панелі, і з 3-кнопковою
  // навігацією (48dp) на іконки лишалось ~20dp. На iOS 88 уже враховує індикатор.
  const navBottom = useSoftSafeAreaInsets().bottom || 0;
  const tabBarHeight = TAB_BAR_HEIGHT + (Platform.OS === 'android' ? navBottom : 0);
  const inactiveTint = isDark ? TAB_BAR_TINT.dark.inactive : TAB_BAR_TINT.light.inactive;
  /**
   * NAT-08: активний підпис мусить тримати 4.5:1 проти тла панелі. У DS v2
   * активна вкладка — нейтральна (text.primary + pill action.primary), а колір
   * проєкту лишається на аватарі/сайдбарі; readableTint — страховка.
   */
  const activeTint = readableTint(
    isDark ? TAB_BAR_TINT.dark.active : TAB_BAR_TINT.light.active,
    tabBarBg,
  );

  return (
    <View style={{ flex: 1 }}>
      {/* Тема проєкту своя (ThemeProvider вище), а кореневий StatusBar іде за
          темою застосунку: темна тема + світлий проєкт давали білі годинник і
          батарею на майже білому тлі (1.23:1). Цей StatusBar — поверх стеку
          кореневого, поки простір проєкту змонтований. */}
      {/* Лише поки простір проєкту у фокусі: стек StatusBar віддає перевагу
          останньому змонтованому, а layout лишається змонтованим під
          /notifications тощо — там темні гліфи лягали б на темне тло. */}
      {focused ? <StatusBar style={isDark ? 'light' : 'dark'} /> : null}
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarActiveTintColor: activeTint,
          // Неактивні — той самий набір, що в особистій панелі (A11Y-06:
          // rgba(80,60,120,0.45) давало 2.24:1 і тут теж).
          tabBarInactiveTintColor: inactiveTint,
          tabBarShowLabel: true,
          // Стилю підпису немає навмисно: кожен таб віддає підпис через
          // tabLabel() — лише так він масштабується під Dynamic Type (NAT-07).
          tabBarStyle: isWide ? { display: 'none' } : {
            position: 'absolute',
            borderTopWidth: 0,
            elevation: 0,
            backgroundColor: 'transparent',
            height: tabBarHeight,
            // paddingTop: 10 звідси прибрано — висота панелі задана числом,
            // тож @react-navigation не додає нижній інсет, а віднімає його
            // зсередини: верхні 10pt було видно, але не натиснути. Те саме
            // вже прибрано в особистій панелі.
          },
          // DS v2.1: Liquid Glass (як особиста панель табів).
          tabBarBackground: () => <GlassTabBarBackground />,
          tabBarIconStyle: { marginTop: 2 },
        }}>
        {PROJECT_NAV_ITEMS.map(item => (
          <Tabs.Screen
            key={item.key}
            name={item.key}
            // P0: без initialParams натискання таба на телефоні відкривало
            // екран БЕЗ `id` — Завдання/Моя робота/Календар падали в
            // особистий простір. Явно прокидаємо id проєкту кожному табу.
            initialParams={{ id }}
            options={{
              title: String(tr[item.labelKey]),
              // NAT-05: явний підпис — без нього VoiceOver читав «calendar, calendar, Календар».
              tabBarAccessibilityLabel: String(tr[item.labelKey]),
              href: visibleKeys.has(item.key) ? undefined : null,
              tabBarLabel: tabLabel(String(tr[item.labelKey])),
              tabBarIcon: ({ color, focused }) => <ProjectTabIcon name={item.icon} color={color} focused={focused} />,
            }}
          />
        ))}
        {/*
          «Ще» (L2) — з'являється лише тоді, коли розділи не вмістились у
          панель. Колір тут рахується САМ, а не береться з `color` навігатора:
          для навігатора цей таб не сфокусований, поки відкритий розділ, що
          живе всередині нього, — а показати «ви тут» треба саме тоді.
        */}
        <Tabs.Screen
          name="more"
          initialParams={{ id }}
          options={{
            title: tr.navGroupMore,
            tabBarAccessibilityLabel: tr.navGroupMore,
            href: overflow.length > 0 ? undefined : null,
            tabBarLabel: tabLabel(tr.navGroupMore),
            tabBarIcon: ({ color, focused }) => <ProjectTabIcon name="ellipsis" color={color} focused={focused || overflowActive} />,
            // Поки відкритий розділ із «Ще», навігатор вважає цей таб
            // неактивним — підміна робить «неактивний» колір активним.
            ...(overflowActive ? { tabBarInactiveTintColor: activeTint } : {}),
          }}
        />
        {/*
          Учасники й Активність (§4) — не розділи проєкту з `constants/projectNav.ts`,
          тому не в мапі вище: досяжні через «Налаштування → Учасники»/Огляд →
          «Уся активність» (router.push), той самий прихований-таб трюк, що й
          `time` у (tabs)/_layout — файл лишається на місці, просто
          без кнопки в барі.
        */}
        <Tabs.Screen name="integrations/settings" initialParams={{ id }} options={{ href: null, headerShown: false }} />
        <Tabs.Screen name="index" initialParams={{ id }} options={{ href: null, headerShown: false }} />
        <Tabs.Screen name="activity" initialParams={{ id }} options={{ href: null, headerShown: false }} />
        {/* Редирект на «Календар» (наради живуть там) — без кнопки в барі. */}
        <Tabs.Screen name="meetings" initialParams={{ id }} options={{ href: null, headerShown: false }} />
      </Tabs>
      <ActiveTimersBar />
    </View>
  );
}

