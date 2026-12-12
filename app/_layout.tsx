import 'react-native-get-random-values'; // полефіл crypto.getRandomValues (до будь-якого використання crypto)
import {
  Manrope_300Light,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  useFonts,
} from '@expo-google-fonts/manrope';
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { type Href, Redirect, router, Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, AppState, View } from 'react-native';
import 'react-native-reanimated';

import { startFeedbackQueue } from '@/api/feedback';
import { DeviceSurfaces } from '@/components/shared/DeviceSurfaces';
import { GlobalNoteCapture } from '@/components/notes/GlobalNoteCapture';
import { RecordMoveHost } from '@/components/shared/RecordMoveSheet';
import { ActionMenuHost } from '@/components/shared/ActionMenuHost';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { NavSidebar } from '@/components/shared/NavSidebar';
import { ModuleGate } from '@/components/shared/ModuleGate';
import { ProjectSidebar } from '@/components/shared/ProjectSidebar';
import { SIDEBAR_HIDDEN_ON, sidebarVisible } from '@/constants/nav';
import { MeshBackground } from '@/components/ds/MeshBackground';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { glass as dsGlass, theme as dsTheme } from '@/constants/theme';
import { projectIdFromPathname } from '@/constants/projectNav';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { usePendingMenuInvite } from '@/hooks/use-pending-menu-invite';
import { useIncomingInviteLinks } from '@/hooks/use-incoming-invite-links';
import { useOrientationLock } from '@/hooks/use-orientation-lock';
import { useResponsive } from '@/hooks/use-responsive';
import { initReporting } from '@/utils/reporting';
import { AppModeProvider, useAppMode } from '@/store/app-mode';
import { AuthProvider, useAuth } from '@/store/auth';
import { AutoBackupProvider } from '@/store/auto-backup';
import { ensureStorageMigrations } from '@/store/migrations';
import { SyncProvider } from '@/store/sync-engine';
import { ProjectSyncProvider } from '@/store/project-sync';
import { I18nProvider, useI18n } from '@/store/i18n';
import {
  rescheduleHealthRemindersFromStorage,
  rescheduleSubscriptionRemindersFromStorage,
  rescheduleTrainingRemindersFromStorage,
} from '@/store/notifications';
import { setupPushInteractionHandlers } from '@/store/push';
import { getPendingRegistration, type PendingRegistration } from '@/store/registration';
import { clearPendingInvite, getPendingInvite } from '@/store/invite-link';
import { getDeepLinkIntent } from '@/store/deep-link-intent';
import { subscribeToStorage } from '@/store/storage';
import { canonicalCloudOrigin, needsAppUpdate } from '@/store/api-config';
import { ThemeProvider } from '@/store/theme-context';
import { TimerProvider } from '@/store/timer-context';
import {
  cachedWorkspaceConfig,
  getWorkspaceIncompatibility,
  isFirstCompatCheckPending,
  loadWorkspaceConfig,
  refreshWorkspaceCompatibility,
  subscribeFirstCompatCheckPending,
  subscribeWorkspaceIncompatibility,
} from '@/store/workspace';

initReporting(); // ініціалізація crash-репортингу (no-op доки не підключено Sentry)

export const unstable_settings = {
  anchor: '(tabs)',
};

// Нижній лист (bottom sheet) для під-екранів профілактики.
// iOS — нативний formSheet із детентами та «грабером»; Android — модал.
// Поява/зникнення — проявлення (crossDissolve), як і в усіх спливаючих шарах;
// тягнення грабером/свайп униз працюють як і раніше.
const SHEET_OPTIONS = {
  headerShown: false,
  presentation: 'formSheet' as const,
  animation: 'fade' as const,
  sheetAllowedDetents: [0.92] as number[],
  sheetGrabberVisible: true,
  sheetCornerRadius: 24,
  contentStyle: { backgroundColor: 'transparent' },
};

/**
 * Гейт стартового екрана (§2 плану).
 *
 * Без workspace_config далі йти нікуди — контракт «без входу застосунок
 * недоступний»: гість завжди бачить або «Адреса workspace», або (коли
 * workspace вже обрано) «Увійти / Зареєструватись». Режим «Розпочати
 * офлайн» прибрано: офлайн — це лише тимчасова відсутність мережі для вже
 * автентифікованого користувача (його `authStatus` лишається 'authed' із
 * кешу навіть без мережі — див. `store/auth.tsx` init()), а не спосіб
 * користуватись застосунком без акаунта.
 */
function AuthGate({ children }: { children: React.ReactNode }) {
  const cs = useColorScheme();
  const isDark = cs === 'dark';
  const { status: authStatus } = useAuth();
  const { ready: modeReady } = useAppMode();
  const pathname = usePathname();

  const [workspaceReady, setWorkspaceReady] = useState(false);
  // Не стан, а щоразовий синхронний зчит із кешу `store/api-config.ts`:
  // `switchWorkspace()` (store/auth.tsx) чистить конфіг ІМПЕРАТИВНО, поза
  // цим деревом, і застояний React-стан не помітив би зміну до наступного
  // мережевого виклику — гість міг би на мить лишитись на екрані іншого
  // (вже покинутого) workspace.
  const [, forceRerender] = useState(0);
  const hasWorkspace = cachedWorkspaceConfig() !== null;
  const [incompat, setIncompat] = useState(() => getWorkspaceIncompatibility());
  const incompatible = incompat !== null;
  // Заявка «за погодженням» (контракт §2.4/§2.5), що чекає рішення адміна —
  // читається окремо від authStatus, бо заявник ще НЕ автентифікований
  // (токенів для нього нема, він гість). Без цього перезапуск застосунку
  // посеред очікування скидав би на «Увійти/Зареєструватись», і одноразовий
  // `request_token` у SecureStore ставав би непридатним завчасно.
  const [pendingReg, setPendingReg] = useState<PendingRegistration | null>(null);

  useEffect(() => {
    let mounted = true;
    void loadWorkspaceConfig().then(config => {
      if (!mounted) return;
      setWorkspaceReady(true);
      // Викликаємо БЕЗ УМОВИ на `config` (major з ревʼю): на свіжому інсталі
      // чи апгрейді з 1.0.x workspace_config ще нема, а `_firstCompatCheckPending`
      // (store/api-config.ts) стартує як `true` й скидає його лише ця функція.
      // Якщо не викликати її тут при `!config`, прапорець лишається `true` до
      // рестарту застосунку — `SyncGate` тримає `isAuthed=false` навіть ПІСЛЯ
      // входу (ні ws/user/, ні синку проєктів). `refreshWorkspaceCompatibility()`
      // сама коротко виходить і скидає прапорець, коли конфігу нема.
      void refreshWorkspaceCompatibility().then(() => { if (mounted) forceRerender(n => n + 1); });
    });
    const unsub = subscribeWorkspaceIncompatibility(v => { if (mounted) setIncompat(v); });
    void getPendingRegistration().then(p => { if (mounted) setPendingReg(p); });
    // Заявку могли створити чи скасувати ПІД ЧАС цієї сесії (register()
    // ставить pending_registration, register-pending.tsx/switchWorkspace
    // прибирають) — без цієї підписки прочитане один раз при монті
    // лишалось би застояним до перезапуску застосунку.
    const unsubPending = subscribeToStorage(key => {
      if (key !== 'pending_registration') return;
      void getPendingRegistration().then(p => { if (mounted) setPendingReg(p); });
    });
    return () => { mounted = false; unsub(); unsubPending(); };
  }, []);

  const allReady = modeReady && authStatus !== 'loading' && workspaceReady;

  // Поки не готові — показуємо порожній фон (уникаємо миготіння)
  if (!allReady) {
    return (
      <View style={{ flex: 1, backgroundColor: dsGlass[isDark ? 'dark' : 'light'].mesh.base }}>
        <MeshBackground />
      </View>
    );
  }

  const isAuthScreen = SIDEBAR_HIDDEN_ON.includes(pathname);

  // Несумісність версій — блокувальний екран незалежно від того, є вже
  // workspace_config чи ні (сумісний раніше сервер міг оновитися щойно).
  // rc1 (compat-n1.md): застаріла збірка → окремий екран «Оновіть застосунок»
  // з посиланням на стор; /workspace лишається доступним («Змінити адресу»).
  if (needsAppUpdate(incompat) && pathname !== '/update-required' && pathname !== '/workspace') {
    return <Redirect href={'/update-required' as Href} />;
  }
  if (incompatible && !needsAppUpdate(incompat) && pathname !== '/workspace') {
    return <Redirect href="/workspace" />;
  }
  // '/invite' — виняток поруч із '/workspace': запрошення (контракт §4.3)
  // само підставляє потрібний workspace (checkWorkspace + setWorkspaceConfig
  // усередині app/invite.tsx), тож на фреш-інсталі без жодного workspace_config
  // його не можна відкидати сюди ж раніше, ніж екран устигне це зробити.
  if (!hasWorkspace && pathname !== '/workspace' && pathname !== '/invite' && pathname !== '/menu-invite') {
    return <Redirect href="/workspace" />;
  }
  if (hasWorkspace && authStatus === 'guest' && !isAuthScreen) {
    // §2.5 — заявка «за погодженням» цього ж workspace ще чекає рішення:
    // повертаємо на екран очікування, а не на «Увійти», інакше поллінг і
    // одноразовий request_token губляться на кожному перезапуску.
    if (pendingReg && pendingReg.workspaceId === cachedWorkspaceConfig()?.workspaceId) {
      return <Redirect href={{ pathname: '/register-pending', params: { requestId: pendingReg.requestId } }} />;
    }
    return <Redirect href="/welcome" />;
  }

  return <>{children}</>;
}

/**
 * Нагадування про оплату підписок (локальні ОС-нотифікації).
 *
 * Живе на рівні кореня, а не на екрані підписок: нагадування мусять
 * переплануватись і тоді, коли підписку продовжили на іншому пристрої (запис
 * синку), і після довгої паузи (прострочена стає «щоденною»), навіть якщо
 * екран підписок сьогодні не відкривали. Лише ЧИТАЄ сховище; дозвіл тут не
 * запитується — фоновий запит дозволу посеред іншого екрана збивав би з толку.
 */
function SubscriptionReminders() {
  const { tr, lang } = useI18n();
  const trRef = React.useRef(tr);
  trRef.current = tr;
  const langRef = React.useRef(lang);
  langRef.current = lang;

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const run = async () => {
      if (cancelled) return;
      try {
        await rescheduleSubscriptionRemindersFromStorage(trRef.current, langRef.current);
      } catch (e) {
        if (__DEV__) console.warn('[subscriptions] планування нагадувань не вдалося:', e);
      }
      if (cancelled) return;
      // DI-05: ліки й звички, що приїхали синком з іншого пристрою, приходять
      // БЕЗ notifIds — єдине джерело правди про заплановане тепер список в ОС.
      // Без цього виклику звірка, написана в store/notifications.ts, мертва.
      try {
        await rescheduleHealthRemindersFromStorage(trRef.current);
      } catch (e) {
        if (__DEV__) console.warn('[health] планування нагадувань не вдалося:', e);
      }
      if (cancelled) return;
      // «Серія під загрозою» (training-module.md §9) — сесії розгортає сервер,
      // вони приїжджають синком у `training_sessions`.
      try {
        await rescheduleTrainingRemindersFromStorage(trRef.current);
      } catch (e) {
        if (__DEV__) console.warn('[training] планування нагадувань не вдалося:', e);
      }
    };
    // Дебаунс: синк пише ключ пачками, а мова/валюти теж можуть змінитися разом.
    const schedule = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { void run(); }, 800);
    };

    schedule();
    const unsubscribe = subscribeToStorage(key => {
      if (key === 'subscriptions' || key === 'finance_currencies' || key === 'notificationsEnabled'
        || key === 'health_meds' || key === 'health_habits' || key === 'training_sessions') schedule();
    });
    const appState = AppState.addEventListener('change', state => {
      if (state === 'active') schedule();
    });
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      unsubscribe();
      appState.remove();
    };
  }, [lang]);

  return null;
}

/**
 * Обробка тапу по push (контракт §7) — реєструє слухач один раз на весь
 * застосунок. Живе на рівні кореня, а не якогось конкретного екрана: пуш
 * (наприклад, «нова заявка на реєстрацію») може прийти, коли адмін узагалі
 * не на екрані адміністрування.
 */
function PushInteractions() {
  useEffect(() => setupPushInteractionHandlers(), []);
  return null;
}

/**
 * Черга звернень «Ідеї та баги» (feedback-inbox.md §11.2) — стартує після
 * входу, а не з екрана: звернення, створене офлайн, мусить дійти на сервер,
 * навіть якщо людина більше не відкриє екран «Ідеї та баги».
 * `startFeedbackQueue` ідемпотентна: повторний виклик лише ще раз проганяє чергу.
 */
function FeedbackQueueRunner() {
  const { status } = useAuth();
  useEffect(() => {
    if (status === 'authed') startFeedbackQueue();
  }, [status]);
  return null;
}

/**
 * Довершує запрошення (§4.3) для того, хто ВЖЕ побачив прев'ю на `/invite`,
 * натиснув «Увійти»/«Зареєструватися» й повернувся автентифікованим у ТОЙ
 * САМИЙ workspace: `pending_invite` (§9.1) лишається в сховищі саме на цей
 * випадок — `/invite` сам себе вже закрив (навігація на `/login`/`/register`),
 * тож прийняти запрошення після успішного входу більше нема кому, крім цього
 * невидимого компонента на корені дерева.
 *
 * `sawNonAuthed` розрізняє РІВНО цей випадок від холодного старту за
 * тим самим deep link'ом, коли людина вже автентифікована в іншій сесії
 * (review finding): без нього ефект бачив би тільки `status === 'authed'` і
 * не міг би відрізнити «щойно завершила вхід із прев'ю запрошення» від
 * «застосунок відкрився і status одразу authed» — а в другому випадку
 * прев'ю (назва проєкту, роль, кнопка «Приєднатися») людина взагалі не
 * бачила, і мовчазне приєднання обходило б крок згоди контракту §4.3(c).
 * Ставиться в true, лише щойно ефект застав status НЕ authed — тобто вхід/
 * реєстрація сталися в цій самій сесії.
 *
 * Не займається жодною іншою гілкою контракту §4.3 — «той самий workspace,
 * уже автентифікований» (пункт (c)) обробляє сам `/invite` інтерактивно,
 * поки він відкритий.
 */
/**
 * rc1 deep links (docs/release-rc1/deeplinks.md): посилання, що прийшло до
 * входу, після входу/реєстрації в ЦІЙ сесії повертає людину на `/open-link`
 * (єдиний споживач наміру, store/deep-link-intent.ts).
 *
 * `login.tsx` веде на `/open-link` сам, тож тут — лише шляхи, що закінчились
 * деінде (реєстрація, екран очікування заявки → вхід). Екрани входу й
 * запрошень пропускаємо: вони ще ведуть власну навігацію, і перебивати її
 * посеред кроку не можна. `sawNonAuthed` — як у PendingInviteAutoJoin:
 * холодний старт уже автентифікованим веде на `/open-link` сам
 * `+native-intent`, повторювати не треба.
 */
const DEEP_LINK_RESUME_SKIP = new Set([
  '/login', '/register', '/register-pending', '/welcome', '/workspace', '/forgot-password',
  '/open-link', '/invite', '/menu-invite', '/training-invite', '/training/invite', '/update-required',
]);

function DeepLinkIntentResume() {
  const { status } = useAuth();
  const pathname = usePathname();
  const sawNonAuthed = useRef(status !== 'authed');

  useEffect(() => {
    if (status !== 'authed') { sawNonAuthed.current = true; return; }
    if (!sawNonAuthed.current || DEEP_LINK_RESUME_SKIP.has(pathname)) return;
    let alive = true;
    void getDeepLinkIntent().then(intent => {
      if (!alive || !intent) return;
      sawNonAuthed.current = false;
      router.replace('/open-link' as Href);
    });
    return () => { alive = false; };
  }, [status, pathname]);
  return null;
}

function PendingInviteAutoJoin() {
  const { status } = useAuth();
  const { tr } = useI18n();
  const sawNonAuthed = useRef(status !== 'authed');

  useEffect(() => {
    if (status !== 'authed') { sawNonAuthed.current = true; return; }
    const cameFromAuthFlowThisSession = sawNonAuthed.current;
    void (async () => {
      const pending = await getPendingInvite();
      if (!pending) return;
      const config = cachedWorkspaceConfig();
      // `canonicalCloudOrigin` — pending_invite, збережений старою збіркою з легасі-хостом (rc1).
      if (!config || config.origin !== canonicalCloudOrigin(pending.ws)) return; // /invite сам розбереться зі зміною workspace
      if (!cameFromAuthFlowThisSession) {
        // Холодний старт уже автентифікованим (race з `/invite`, review
        // finding) — людина ще не бачила прев'ю й не тиснула «Приєднатися».
        // Ведемо на екран запрошення замість мовчазного приєднання.
        router.push({ pathname: '/invite', params: { ws: pending.ws, projectId: pending.projectId, token: pending.token } } as never);
        return;
      }
      try {
        const { acceptInvite } = await import('@/store/project-team');
        const { addRecentProject, syncProject } = await import('@/store/project-sync');
        const result = await acceptInvite(pending.token);
        await clearPendingInvite();
        const projectId = (result.project as { id?: string } | null)?.id;
        if (projectId) {
          await addRecentProject(projectId);
          void syncProject(projectId);
        }
      } catch (e) {
        // Токен протух/відкликано між посиланням і входом, або вже учасник —
        // не блокуємо застосунок мовчазною повторною спробою щохвилини, але й
        // не чистимо `pending_invite` МОВЧКИ (review finding: людина інакше
        // ніколи не дізнається, що приєднання не відбулося).
        if (__DEV__) console.warn('[invite] авто-приєднання після входу не вдалося:', e);
        Alert.alert(tr.error, tr.inviteInvalid);
        await clearPendingInvite();
      }
    })();
  }, [status, tr]);

  return null;
}

/**
 * Екрани входу — самодостатні: користувач ще не всередині додатку, і
 * навігація по розділах йому нікуди не веде.
 */

/**
 * Тема react-navigation на токенах DS v2: фон Stack-екранів і модалок —
 * bg.canvas, а не дефолтний білий/чорний, інакше між переходами блимає
 * «чужий» колір.
 */
const NAV_THEME_LIGHT = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: dsTheme.light.action.primary,
    background: dsGlass.light.mesh.base,
    card: dsTheme.light.surface.card,
    text: dsTheme.light.text.primary,
    border: dsTheme.light.border.hairline,
    notification: dsTheme.light.status.danger,
  },
};
const NAV_THEME_DARK = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: dsTheme.dark.action.primary,
    background: dsGlass.dark.mesh.base,
    card: dsTheme.dark.surface.card,
    text: dsTheme.dark.text.primary,
    border: dsTheme.dark.border.hairline,
    notification: dsTheme.dark.status.danger,
  },
};

/** Стеля очікування шрифтів: далі малюємо системним, щоб старт не завис. */
const FONT_WAIT_MS = 2500;

function RootLayoutContent() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { isWide } = useResponsive();
  const pathname = usePathname();
  // Поза <AuthGate>, навмисно: посилання (§4.3) може прийти будь-коли, у тому
  // числі до того, як workspace/сесія взагалі готові (AuthGate тоді малює
  // порожній View замість Stack) — сам router.push('/invite') звідти й
  // виводить на екран, що встановлює потрібний workspace.
  useIncomingInviteLinks();
  usePendingMenuInvite();

  // Сайдбар живе ТУТ, а не в (tabs)/_layout: інакше Stack-екрани
  // (Проєкти, Нотатки, Контейнери…) відкривалися б поверх нього, і
  // постійна навігація зникала б рівно там, де вона найпотрібніша.
  const showSidebar = sidebarVisible(isWide, pathname);
  // Простір проєкту — повна зміна контексту (план §3): поки шлях лежить у
  // `/project/{id}/...`, той самий слот сайдбара показує НЕ особисту
  // навігацію, а сайдбар проєкту («← Особисте» + свічер + розділи).
  const sidebarProjectId = showSidebar ? projectIdFromPathname(pathname) : null;

  return (
    <NavigationThemeProvider value={isDark ? NAV_THEME_DARK : NAV_THEME_LIGHT}>
      {/* Віджети, годинник, Live Activity, Android-поверхні — листовий
          компонент поза AuthGate: їхні оновлення не перемальовують корінь. */}
      <DeviceSurfaces />
      <AuthGate>
        <View style={{ flex: 1, flexDirection: 'row' }}>
        {/* DS v2.1: кольоровий mesh під усім застосунком — його заломлює скляний
            сайдбар (планшет) і він же видно між переходами. Екрани малюють свій
            <MeshBackground/> (або <GlassScreen>) поверх — непрозоро, щоб
            native-stack перехід не просвічував попередній екран. */}
        <MeshBackground />
        {showSidebar && (sidebarProjectId
          ? <ProjectSidebar projectId={sidebarProjectId} pathname={pathname} isDark={isDark} />
          : <NavSidebar pathname={pathname} isDark={isDark} />)}
        <View style={{ flex: 1 }}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="project/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="workspace" options={{ headerShown: false }} />
          <Stack.Screen name="update-required" options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="open-link" options={{ headerShown: false, animation: 'fade' }} />
          <Stack.Screen name="no-access" options={{ headerShown: false }} />
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="register" options={{ headerShown: false }} />
          <Stack.Screen name="register-pending" options={{ headerShown: false }} />
          <Stack.Screen name="invite" options={{ headerShown: false }} />
          <Stack.Screen name="admin-workspace" options={{ headerShown: false }} />
          <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
          <Stack.Screen name="account" options={{ headerShown: false }} />
          <Stack.Screen name="devices" options={{ headerShown: false }} />
          <Stack.Screen name="projects" options={{ headerShown: false }} />
          <Stack.Screen name="clients" options={{ headerShown: false }} />
          <Stack.Screen name="client/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="notes" options={{ headerShown: false }} />
          <Stack.Screen name="archive" options={{ headerShown: false }} />
          <Stack.Screen name="feedback" options={{ headerShown: false }} />
          {/* Редиректи на /feedback — лишаються на один реліз (закладки, старі push). */}
          <Stack.Screen name="bugs" options={{ headerShown: false }} />
          <Stack.Screen name="ideas" options={{ headerShown: false }} />
          <Stack.Screen name="subtasks" options={{ headerShown: false }} />
          <Stack.Screen name="task-group" options={{ headerShown: false }} />
          <Stack.Screen name="finance-stats" options={{ headerShown: false }} />
          <Stack.Screen name="time-stats" options={{ headerShown: false }} />
          <Stack.Screen name="time-records" options={{ headerShown: false }} />
          <Stack.Screen name="banks" options={{ headerShown: false }} />
          <Stack.Screen name="data" options={{ headerShown: false }} />
          <Stack.Screen name="donate" options={{ headerShown: false }} />
          <Stack.Screen name="developer" options={{ headerShown: false }} />
          <Stack.Screen name="sync" options={{ headerShown: false }} />
          <Stack.Screen name="containers" options={{ headerShown: false }} />
          <Stack.Screen name="calendar" options={{ headerShown: false }} />
          {/* Редирект на /calendar — «Наради» стали «Календарем» (push, deep link, закладки). */}
          <Stack.Screen name="meetings" options={{ headerShown: false }} />
          <Stack.Screen name="budget" options={{ headerShown: false }} />
          <Stack.Screen name="subscriptions" options={{ headerShown: false }} />
          <Stack.Screen name="apple-health" options={{ headerShown: false }} />
          <Stack.Screen name="workouts" options={{ headerShown: false }} />
          <Stack.Screen name="health-profile" options={{ headerShown: false }} />
          <Stack.Screen name="health-nutrition" options={{ headerShown: false }} />
          <Stack.Screen name="health-activity" options={{ headerShown: false }} />
          <Stack.Screen name="health-sleep" options={{ headerShown: false }} />
          <Stack.Screen name="health-vitals" options={{ headerShown: false }} />
          <Stack.Screen name="health-body" options={{ headerShown: false }} />
          <Stack.Screen name="health-summary" options={{ headerShown: false }} />
          <Stack.Screen name="health-prevention" options={{ headerShown: false }} />
          <Stack.Screen name="health-meds" options={SHEET_OPTIONS} />
          <Stack.Screen name="health-checkups" options={SHEET_OPTIONS} />
          <Stack.Screen name="health-vaccines" options={SHEET_OPTIONS} />
          <Stack.Screen name="health-habits" options={SHEET_OPTIONS} />
          <Stack.Screen name="notifications" options={{ headerShown: false }} />
          <Stack.Screen name="integrations" options={{ headerShown: false }} />
          <Stack.Screen name="integrations/settings" options={{ headerShown: false }} />
          <Stack.Screen name="integrations/google" options={{ headerShown: false, animation: 'none' }} />
          <Stack.Screen name="settings-notifications" options={{ headerShown: false }} />
          <Stack.Screen name="settings-modules" options={{ headerShown: false }} />
          <Stack.Screen name="training" options={{ headerShown: false }} />
          <Stack.Screen name="work-teams" options={{ headerShown: false }} />
          <Stack.Screen name="settings-availability" options={{ headerShown: false }} />
          <Stack.Screen name="training-invite" options={{ headerShown: false }} />
          <Stack.Screen name="c/[workspaceId]/[slug]" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', animation: 'fade', title: 'Modal' }} />
        </Stack>
        {/* Заглушка вимкненого модуля для Stack-екранів (/meetings, /notes, …)
            — централізовано за маршрутом, а не в кожному екрані: див.
            components/shared/ModuleGate.tsx. Вкладки обслуговує (tabs)/_layout. */}
        <ModuleGate pathname={pathname} scope="stack" />
        </View>
        </View>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <SubscriptionReminders />
        <PushInteractions />
        <FeedbackQueueRunner />
        <PendingInviteAutoJoin />
        <DeepLinkIntentResume />
        {/* Швидкий запис нотатки поверх будь-якого екрана: віджети
            (notes?capture=1 → app/+native-intent.tsx) і дія іконки «Нова нотатка». */}
        <GlobalNoteCapture />
        {/* B38: «Перенести / Копіювати в…» — один кореневий аркуш для задач, нотаток, зустрічей. */}
        <RecordMoveHost />
        {/* Меню дій з >3 кнопками на Android (utils/actionMenu.ts): системний
            Alert там обрізає решту кнопок. */}
        <ActionMenuHost />
      </AuthGate>
    </NavigationThemeProvider>
  );
}

function SyncGate({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const [migrated, setMigrated] = useState(false);
  // Мінор із ревʼю: перша перевірка сумісності workspace ЦІЄЇ сесії ще не
  // завершилась — без цієї затримки SyncProvider/ProjectSyncProvider і
  // WebSocket стартували б із кешованого `status === 'authed'` РАНІШЕ, ніж
  // `AuthGate` устигне звірити, що origin і досі той самий workspace/акаунт
  // (self-host сервер, переінстальований з тим самим SECRET_KEY, але свіжою
  // БД — старий JWT лишається валідним для випадково того самого user id вже
  // ІНШОГО акаунта). Див. `store/api-config.ts` isFirstCompatCheckPending.
  const [compatCheckPending, setCompatCheckPending] = useState(() => isFirstCompatCheckPending());

  // Міграції мусять завершитись ДО першого обміну: рушій читає колекції за
  // їхньою поточною формою, і синк застарілої форми запише на сервер сміття.
  // UI при цьому не блокуємо — притримуємо лише синхронізацію.
  // ensureStorageMigrations, а не runStorageMigrations: на ту саму обіцянку
  // чекає TimerProvider, перш ніж прочитати реєстр таймерів.
  useEffect(() => {
    ensureStorageMigrations()
      .catch(e => {
        // Ковтати це мовчки не можна: далі синк читатиме колекції в застарілій
        // формі. Форму він тепер переживе (див. sync-engine), але дані такого
        // ключа на сервер не поїдуть, і причина має бути видимою.
        console.warn('[migrations] НЕ ВІДПРАЦЮВАЛИ — дані лишились у старій формі:', e);
      })
      .finally(() => setMigrated(true));
  }, []);

  useEffect(() => subscribeFirstCompatCheckPending(setCompatCheckPending), []);

  const isAuthed = migrated && status === 'authed' && !compatCheckPending;
  return (
    <SyncProvider isAuthed={isAuthed}>
      <ProjectSyncProvider isAuthed={isAuthed}>
        {children}
      </ProjectSyncProvider>
    </SyncProvider>
  );
}

export default function RootLayout() {
  useOrientationLock();
  // Manrope (DS v2) — 300/400/500/600/700. Рендер чекає на шрифти, але не
  // вічно: помилка завантаження або FONT_WAIT_MS — і далі йдемо із
  // системним шрифтом (родина, якої нема, на iOS/Android мовчки падає на системну).
  const [fontsLoaded, fontError] = useFonts({
    Manrope_300Light,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });
  const [fontWaitOver, setFontWaitOver] = useState(false);
  useEffect(() => {
    if (fontError && __DEV__) console.warn('[fonts] Manrope не завантажився, лишаємо системний:', fontError);
  }, [fontError]);
  useEffect(() => {
    const id = setTimeout(() => setFontWaitOver(true), FONT_WAIT_MS);
    return () => clearTimeout(id);
  }, []);
  if (!fontsLoaded && !fontError && !fontWaitOver) return null;

  return (
    // Кореневий GestureHandlerRootView (Layout System v2.4): свайп рядків
    // (SwipeRow) і жести панелей працюють у дереві екранів, а не лише в
    // модалках, що мали власний root.
    <GestureHandlerRootView style={{ flex: 1 }}>
    <ErrorBoundary>
      <I18nProvider>
        <AppModeProvider>
          <AuthProvider>
            <SyncGate>
              <ThemeProvider>
                <AutoBackupProvider>
                  <TimerProvider>
                    <RootLayoutContent />
                  </TimerProvider>
                </AutoBackupProvider>
              </ThemeProvider>
            </SyncGate>
          </AuthProvider>
        </AppModeProvider>
      </I18nProvider>
    </ErrorBoundary>
    </GestureHandlerRootView>
  );
}
