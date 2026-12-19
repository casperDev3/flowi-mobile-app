/**
 * constants/nav.ts
 *
 * Структура розділів для сайдбара на широкому екрані.
 *
 * Пункти й групування дослівно повторюють веб (`flowi-web-app/app/(cabinet)/layout.tsx`
 * NAV_GROUPS, `flowi-web-app/lib/nav-groups.ts`): ті самі осі групування
 * (Робота / Особисте / Ще / Розробка), той самий порядок і ті самі назви —
 * через ключі і18n, а не окремий текст, щоб мова лишалась рантайм-вибором.
 * Маршрут для кожного пункту — мобільний відповідник; веб-пункт без
 * мобільного екрана (наприклад «Зведення здоров'я», що на мобільному —
 * частина хаба «Здоров'я») сюди не потрапляє. Пункти, які є тільки на
 * мобільному (Архів), веб-аналога не мають, тож ідуть у «Ще» —
 * розділ, куди й на вебі складено рідше вживане.
 *
 * «Ідеї та баги» — один пункт на обох платформах: на мобільному це один
 * екран `feedback.tsx` із перемикачем «Ідеї | Баги» (feedback-inbox.md §10.1);
 * старі `/ideas` і `/bugs` лишились редиректами.
 *
 * «Під рукою» — не те саме, що «усі одночасно на екрані». Повний перелік
 * вищий за альбомний 11″ iPad, тож рідше вживані групи згортаються (див.
 * isGroupCollapsed): один тап замість трьох лишається, а сайдбар перестає
 * скролитись.
 *
 * Маніфест лежить окремо від компонента, бо його читає і сайдбар, і
 * підсвітка активного пункту: обидва мусять погоджуватися, що таке
 * «поточний розділ», інакше активним світитиметься не те.
 */
import { Platform } from 'react-native';

import type { IconSymbolName } from '@/components/ui/icon-symbol';
import type { Translations } from '@/store/translations';

/**
 * Ідентифікатор модуля, який можна вимкнути.
 *
 * Значення — це те, що лежить у синхронізованому 'ui_preferences'
 * (store/ui-preferences.ts) і мусить збігатися з вебом
 * (`flowi-web-app/lib/nav-groups.ts`, `ModuleId`): вимкнули на телефоні —
 * зникло і в сайдбарі веба. Саме тому ідентифікатори не прив'язані до
 * маршрутів (вони на платформах різні), а названі за модулем.
 *
 * Частина ідентифікаторів є лише на одній платформі: `archive`, `time_records`
 * і `bugs` — мобільні (веб таких сторінок не має), `health_summary`,
 * `health_profile` і `prevention` — вебові (на мобільному це вкладки одного
 * екрана «Здоров'я», а не окремі розділи меню). Це не розходження контракту:
 * платформа, яка ідентифікатора не знає, просто не показує для нього
 * перемикача і зберігає значення незмінним (parseUiPreferences копіює список
 * як є).
 */
export type ModuleId =
  | 'tasks' | 'projects' | 'clients' | 'meetings' | 'time' | 'notes' | 'integrations'
  | 'finance' | 'budget' | 'subscriptions' | 'banks' | 'health'
  | 'health_summary' | 'health_profile' | 'prevention' | 'workouts' | 'training'
  | "menu"
  | 'containers'
  | 'archive' | 'time_records'
  | 'ideas' | 'bugs';

/**
 * Модулі, які вимкнути НЕ МОЖНА (рішення власника продукту, пункт 10):
 * «Ідеї та баги» — канал, яким повідомляють про проблеми, зокрема «зник
 * розділ». Вимкнений, він не дав би поскаржитись саме на це.
 *
 * Вимкнення, що вже лежить у синхронізованому ui_preferences (його могли
 * записати старіша збірка чи веб), НЕ переписується — лише ігнорується
 * (isModuleEnabled у store/ui-preferences.ts). Перемикача для них немає
 * (moduleSections). Той самий список — у вебі (`lib/nav-groups.ts`).
 *
 * Живе тут, а не в store/ui-preferences.ts, бо його мусить знати фільтр
 * сайдбара нижче, а цей файл не може тягнути сховище (його імпортують
 * чисті тести й рендер-функції); ui-preferences реекспортує його.
 */
export const ALWAYS_ON_MODULES: readonly string[] = Object.freeze(['ideas', 'bugs']);

/** Чи є модуль із тих, що вимкнути не можна. */
export function isAlwaysOnModule(moduleId: string | undefined): boolean {
  return Boolean(moduleId) && ALWAYS_ON_MODULES.includes(moduleId as string);
}

/** Те саме правило, що isModuleEnabled у store/ui-preferences.ts — без сховища. */
function moduleOn(disabled: readonly string[], moduleId: string | undefined): boolean {
  return !moduleId || isAlwaysOnModule(moduleId) || !disabled.includes(moduleId);
}

export interface NavItem {
  /** Шлях для router.push. Має збігатися з тим, що дає usePathname(). */
  route: string;
  icon: IconSymbolName;
  /** Ключ у словнику, а не готовий рядок: мова змінюється в рантаймі. */
  labelKey: keyof Translations;
  /**
   * Модуль, яким керує екран налаштувань модулів. Пункт БЕЗ нього —
   * системний: «Сьогодні» (домівка, без неї застосунку нікуди приземлитись),
   * «Налаштування» (звідти ж модулі й вмикають назад) і «Адміністрування
   * workspace» (видимість дає роль, а не вибір користувача).
   */
  module?: ModuleId;
  /**
   * Пункт — ВКЛАДКА іншого розділу, а не окремий розділ меню
   * (finance-revamp.md §2.3: «Бюджет», «Підписки», «Рахунки» стали вкладками
   * «Фінансів»). Запис лишається в маніфесті, бо з нього виводяться перемикачі
   * модулів (moduleSections) і підписи заглушок; сайдбар його не малює —
   * {@link menuNavGroups}. Те саме поле, що й `NavEntry.tabOf` на вебі.
   */
  tabOf?: ModuleId;
  /**
   * Додаткові шляхи, на яких пункт теж підсвічується: підекрани без власного
   * пункту меню (налаштування сповіщень і модулів → «Налаштування»).
   */
  activeOn?: readonly string[];
}

export interface NavGroup {
  /**
   * Стабільний ключ для запам'ятовування згорнутості. Групи без нього
   * (Робота і Налаштування внизу) не згортаються ніколи: ховати те, чим
   * користуються щодня, заради місця — погана угода. Так само й на вебі.
   */
  id?: string;
  /** null — група без заголовка. */
  titleKey: keyof Translations | null;
  items: NavItem[];
  /**
   * Службова група сайдбара ПЛАНШЕТА (не з маніфесту): 'overview' — «Сьогодні»
   * над усіма групами, 'pinned' — закріплені розділи під ним
   * ({@link tabletNavGroups}, {@link applyPinnedSections}).
   */
  kind?: 'overview' | 'pinned';
}

export const NAV_GROUPS: NavGroup[] = [
  // Робота — веб-група без id: завжди розгорнута, як і на вебі.
  {
    titleKey: 'navGroupWork',
    items: [
      { route: '/(tabs)/today',   icon: 'house.fill',   labelKey: 'tabToday' },
      { route: '/(tabs)',         icon: 'checklist',    labelKey: 'tabTasks',     module: 'tasks' },
      { route: '/projects',       icon: 'folder',       labelKey: 'projects',     module: 'projects' },
      // Клієнти — окремий розділ поруч із Проєктами (не вкладка в них).
      { route: '/clients',        icon: 'person.crop.rectangle.stack', labelKey: 'navClients', module: 'clients' },
      // «Наради» стали «Календарем»: зустрічі + дедлайни завдань + спринти.
      // Модуль лишився 'meetings' — це ключ ui_preferences, спільний із вебом;
      // старий /meetings редиректить сюди й теж підсвічує пункт.
      { route: '/calendar',       icon: 'calendar',     labelKey: 'calendar',     module: 'meetings', activeOn: ['/meetings'] },
      { route: '/(tabs)/time',    icon: 'timer',        labelKey: 'navTime',      module: 'time' },
      { route: '/integrations', icon: 'link', labelKey: 'integrations', module: 'integrations' },
      { route: '/notes',          icon: 'note.text',    labelKey: 'notes',        module: 'notes' },
    ],
  },
  // Особисте — веб-група з id: збірна, як і на вебі, лишається розгорнутою за
  // замовчуванням (в DEFAULT_COLLAPSED_GROUP_IDS її немає).
  {
    id: 'personal',
    titleKey: 'navGroupPersonal',
    items: [
      { route: '/(tabs)/explore', icon: 'banknote',       labelKey: 'tabFinance',        module: 'finance' },
      // Бюджет, підписки і рахунки — вкладки «Фінансів» (explore?tab=…,
      // finance-revamp.md §2.3): у сайдбарі їх немає (menuNavGroups), а записи
      // лишаються заради перемикачів модулів — ModuleId не скорочуємо.
      { route: '/budget',         icon: 'chart.pie.fill', labelKey: 'navBudget',         module: 'budget',        tabOf: 'finance' },
      { route: '/subscriptions',  icon: 'repeat',         labelKey: 'navSubscriptions',  module: 'subscriptions', tabOf: 'finance' },
      { route: '/banks',          icon: 'building.columns.fill', labelKey: 'piggyBanks', module: 'banks',         tabOf: 'finance' },
      { route: '/(tabs)/health',  icon: 'figure.run',     labelKey: 'tabHealth',         module: 'health' },
    ],
  },
  {
    id: 'more',
    titleKey: 'navGroupMore',
    items: [
      // «Зведення здоровʼя», «Профіль здоровʼя» і «Профілактика» прибрані з
      // меню: розділ «Здоровʼя» тепер ОДИН екран із вкладками (Огляд ·
      // Харчування · Активність і тренування · Сон · Тіло і вітальні ·
      // Профілактика), а профіль і джерела даних — його налаштування за
      // шестернею. Чотири пункти про один розділ читались як чотири розділи,
      // і «де подивитись сон» залежало від того, який із них ви відкрили.
      // Маршрути живі: старі шляхи редиректять кожен на свою вкладку.
      //
      // «Тренування» лишаються ОКРЕМИМ пунктом навмисно — це свій модуль із
      // групами й програмами, а не вкладка здоровʼя; вкладка «Активність і
      // тренування» лише показує їхнє зведення й веде сюди.
      { route: '/workouts',          icon: 'dumbbell.fill',   labelKey: 'workoutsLabel',    module: 'workouts' },
      // Групи тренувань (training-module.md §10): окремий модуль `training`,
      // як і на вебі (`lib/nav-groups.ts`), — вимкнення особистого журналу
      // не має ховати групу, де людина тренер.
      { route: "/menu",
        icon: "fork.knife",
        labelKey: "menuNavLabel",
        module: "menu",
      },
      { route: '/training',          icon: 'person.2.fill',   labelKey: 'tgNavLabel',       module: 'training' },
      { route: '/containers',        icon: 'shippingbox.fill',labelKey: 'containers',       module: 'containers' },
      // Мобільні службові пункти без веб-аналога — теж сюди.
      // («Спільне» тут стояло раніше — прибрано разом з екраном: §4 плану,
      // «Спільне зливається в проєкти», жорсткий перехід.)
      { route: '/archive',       icon: 'archivebox',    labelKey: 'archive',    module: 'archive' },
      // «Записи часу» прибрано з меню: це дубль «Часу» (той самий журнал,
      // лише інша вкладка). Маршрут /time-records лишається редиректом —
      // на нього ведуть закладки й сповіщення, — а ModuleId 'time_records'
      // лишається в типі, бо може лежати в синхронізованому списку вимкнених.
    ],
  },
  {
    id: 'dev',
    titleKey: 'navGroupDev',
    items: [
      // ОДИН пункт «Ідеї та баги» під модулем 'ideas' — як і на вебі
      // (feedback-inbox.md §10.1). ModuleId 'bugs' лишається в типі, бо лежить
      // у синхронізованому ui_preferences.disabledModules, але більше НІЧИМ не
      // керує: інакше той, хто колись сховав баги, втратив би й ідеї.
      { route: '/feedback',     icon: 'lightbulb.fill', labelKey: 'fbTitle', module: 'ideas' },
    ],
  },
  {
    titleKey: null,
    items: [
      {
        route: '/(tabs)/settings',
        icon: 'gearshape.fill',
        labelKey: 'tabOptions',
        activeOn: ['/notifications', '/settings-notifications', '/settings-modules'],
      },
    ],
  },
];

/**
 * Групи, згорнуті у користувача, який ще нічого не налаштовував.
 *
 * Той самий вибір, що й на вебі (`DEFAULT_COLLAPSED_GROUP_IDS` у
 * `lib/nav-groups.ts`): «Ще» і «Розробка» згорнуті, «Робота» й «Особисте» —
 * розгорнуті. Повний перелік усіх пунктів вищий за альбомний 11″ iPad, тож
 * рідше вживані групи ховаються — інакше сайдбар скролився б завжди.
 */
export const DEFAULT_COLLAPSED_GROUP_IDS: readonly string[] = ['more', 'dev'];

/**
 * «Адміністрування workspace» — видиме лише адміну (контракт §2.7).
 *
 * На вебі (`app/(cabinet)/layout.tsx`) цей пункт додається до групи «Особисте» в
 * рантаймі за `user.isAdmin`, а не лежить у статичному манiфесті — там-таки
 * пояснено чому: «Особисте» и є та сама група, яку §1 плану дзеркалить
 * сайдбар планшета, тож додаючи пункт сюди тим самим способом, він
 * з'являється і тут без окремого рішення про групування.
 */
export const ADMIN_NAV_ITEM: NavItem = {
  route: '/admin-workspace',
  icon: 'shield.fill',
  labelKey: 'adminWorkspaceTitle',
};

/** `NAV_GROUPS`, доповнений `ADMIN_NAV_ITEM` для адміна — інакше як є. */
export function navGroupsFor(isAdmin: boolean): NavGroup[] {
  if (!isAdmin) return NAV_GROUPS;
  return NAV_GROUPS.map(group =>
    group.id === 'personal' ? { ...group, items: [...group.items, ADMIN_NAV_ITEM] } : group,
  );
}

// ─── Вимкнені модулі ─────────────────────────────────────────────────────────

/** Екран, де модулі вмикають назад. Звідси ж веде кнопка заглушки на телефоні. */
export const MODULE_SETTINGS_ROUTE = '/settings-modules';

/**
 * Ті самі групи без пунктів вимкнених модулів.
 *
 * Група, яка після фільтра лишилась порожньою, зникає цілком: заголовок
 * «Розробка» з лічильником 0 і без жодного рядка читається як збій, а не як
 * «ви це вимкнули».
 *
 * Системні пункти (без `module`) не фільтруються ніколи — інакше, вимкнувши
 * все, користувач лишився б без входу в налаштування, тобто без способу
 * увімкнути щось назад.
 */
export function visibleNavGroups(groups: NavGroup[], disabled: readonly string[]): NavGroup[] {
  if (!disabled.length) return groups;
  const result: NavGroup[] = [];
  for (const group of groups) {
    // moduleOn, а не `disabled.includes`: модулі ALWAYS_ON («Ідеї та
    // баги») лишаються в меню, навіть якщо їх вимкнено збереженим значенням.
    const items = group.items.filter(item => moduleOn(disabled, item.module));
    if (items.length) result.push(items.length === group.items.length ? group : { ...group, items });
  }
  return result;
}

/**
 * Групи САЙДБАРА: без пунктів-вкладок ({@link NavItem.tabOf}). Застосовується
 * поверх {@link visibleNavGroups}; група, що лишилась порожньою, зникає.
 * Дзеркало `menuNavGroups` у `flowi-web-app/lib/nav-groups.ts`.
 */
export function menuNavGroups(groups: NavGroup[]): NavGroup[] {
  const result: NavGroup[] = [];
  for (const group of groups) {
    const items = group.items.filter(item => !item.tabOf);
    if (items.length) result.push(items.length === group.items.length ? group : { ...group, items });
  }
  return result;
}

// ─── Сайдбар планшета: «Огляд» угорі, «Інтеграції» в «Ще», закріплені ────────
//
// ЛИШЕ планшет (docked NavSidebar). Маніфест NAV_GROUPS не змінюється: з нього
// ж будуються шухляда телефона й перелік модулів у налаштуваннях телефона, а
// телефон за рішенням власника лишається як був. Тому перегрупування — чиста
// функція поверх маніфесту, яку викликає лише планшетний сайдбар.

/** Маршрут «Сьогодні» (Огляд) — пункт, що на планшеті стоїть над усіма групами. */
export const OVERVIEW_ROUTE = '/(tabs)/today';

/**
 * Групи сайдбара планшета: «Сьогодні» (Огляд) винесено в окрему групу без
 * заголовка НАД «Роботою»; «Інтеграції» переїхали з «Роботи» в кінець «Ще».
 * Вхід — маніфест (або його відфільтровані варіанти); пункти не губляться й
 * не дублюються. Якщо групи «Ще» немає (усе в ній вимкнено) — створюється.
 */
export function tabletNavGroups(groups: readonly NavGroup[]): NavGroup[] {
  let overview: NavItem | undefined;
  let integrations: NavItem | undefined;
  const stripped: NavGroup[] = [];
  for (const group of groups) {
    const items: NavItem[] = [];
    for (const item of group.items) {
      if (item.route === OVERVIEW_ROUTE) overview = item;
      else if (item.module === 'integrations' && group.id !== 'more') integrations = item;
      else items.push(item);
    }
    if (items.length) stripped.push(items.length === group.items.length ? group : { ...group, items });
  }
  if (integrations) {
    const moved = integrations;
    const moreIndex = stripped.findIndex(group => group.id === 'more');
    if (moreIndex >= 0) {
      stripped[moreIndex] = { ...stripped[moreIndex], items: [...stripped[moreIndex].items, moved] };
    } else {
      // «Ще» стоїть перед «Розробкою» і нижньою групою налаштувань.
      const devIndex = stripped.findIndex(group => group.id === 'dev' || (!group.titleKey && !group.kind));
      const more: NavGroup = { id: 'more', titleKey: 'navGroupMore', items: [moved] };
      if (devIndex >= 0) stripped.splice(devIndex, 0, more);
      else stripped.push(more);
    }
  }
  return overview ? [{ titleKey: null, kind: 'overview', items: [overview] }, ...stripped] : stripped;
}

/** Чи можна закріпити пункт: лише розділ-модуль (не системний і не вкладка). */
export function isPinnableNavItem(item: Pick<NavItem, 'module' | 'tabOf' | 'route'>): item is NavItem & { module: ModuleId } {
  return Boolean(item.module) && !item.tabOf && item.route !== OVERVIEW_ROUTE;
}

/**
 * Збережений список закріплених → чистий масив модулів без дублікатів у
 * порядку закріплення. Сміття (не масив, не рядки) — «нічого не закріплено».
 */
export function sanitizePinnedSections(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const id of raw) {
    if (typeof id !== 'string') continue;
    const trimmed = id.trim();
    if (trimmed && !out.includes(trimmed)) out.push(trimmed);
  }
  return out;
}

/** Закріпити / відкріпити модуль. Нове закріплення стає в кінець списку. */
export function togglePinnedSection(prev: unknown, module: string, pinned?: boolean): string[] {
  const list = sanitizePinnedSections(prev);
  if (!module) return list;
  const has = list.includes(module);
  const want = pinned ?? !has;
  if (want === has) return list;
  return want ? [...list, module] : list.filter(id => id !== module);
}

/**
 * Закріплені розділи — окремою групою (kind 'pinned') одразу під «Оглядом»;
 * з рідних груп вони на цей час зникають (відкріпили — повертаються на своє
 * місце, бо порядок рідних груп не чіпається). Застосовується ПІСЛЯ
 * visibleNavGroups/menuNavGroups: вимкнений модуль не з'являється, навіть
 * якщо закріплений, а запис про закріплення лишається (увімкнули — і він
 * знову вгорі). Група, що спорожніла, зникає.
 */
export function applyPinnedSections(groups: readonly NavGroup[], pinned: readonly string[]): NavGroup[] {
  const ids = sanitizePinnedSections(pinned);
  if (!ids.length) return [...groups];
  const found = new Map<string, NavItem>();
  const rest: NavGroup[] = [];
  for (const group of groups) {
    if (group.kind === 'pinned') continue;
    const items = group.items.filter(item => {
      if (isPinnableNavItem(item) && ids.includes(item.module) && !found.has(item.module)) {
        found.set(item.module, item);
        return false;
      }
      return true;
    });
    if (items.length) rest.push(items.length === group.items.length ? group : { ...group, items });
  }
  const pinnedItems = ids.map(id => found.get(id)).filter((item): item is NavItem => Boolean(item));
  if (!pinnedItems.length) return rest;
  const pinnedGroup: NavGroup = { titleKey: null, kind: 'pinned', items: pinnedItems };
  const at = rest[0]?.kind === 'overview' ? 1 : 0;
  return [...rest.slice(0, at), pinnedGroup, ...rest.slice(at)];
}

/** Чи підсвічувати пункт: сам маршрут або один із його підекранів (`activeOn`). */
export function isNavItemActive(item: Pick<NavItem, 'route' | 'activeOn'>, pathname: string): boolean {
  return isRouteActive(item.route, pathname) || Boolean(item.activeOn?.includes(pathname));
}

export interface ModuleSection {
  /** null — група без заголовка; у списку модулів таких немає. */
  titleKey: keyof Translations;
  items: (NavItem & { module: ModuleId })[];
}

/**
 * Перелік модулів для екрана налаштувань — ВИВЕДЕНИЙ із NAV_GROUPS, а не
 * записаний поруч другим списком.
 *
 * Інакше два переліки розійшлися б на першому ж новому розділі: сайдбар знав
 * би про нього, а налаштування — ні, і вимкнути його було б нічим. Побічний
 * наслідок того самого рішення — групування збігається з сайдбаром само
 * собою, без окремої домовленості.
 */
/**
 * Ключ підпису модуля — щоб заглушка вимкненої вкладки називала розділ тим
 * самим словом, що й сайдбар зі списком модулів.
 */
export function moduleLabelKey(module: ModuleId): keyof Translations | undefined {
  for (const group of NAV_GROUPS) {
    const item = group.items.find(candidate => candidate.module === module);
    if (item) return item.labelKey;
  }
  return undefined;
}

export function moduleSections(groups: readonly NavGroup[] = NAV_GROUPS): ModuleSection[] {
  const sections: ModuleSection[] = [];
  for (const group of groups) {
    if (!group.titleKey) continue;
    // Модулі ALWAYS_ON («Ідеї та баги») перемикача не мають: вимкнути їх не
    // можна, а рядок, що нічого не змінює, лише бреше. Група, де лишились
    // тільки вони («Розробка»), зникає зі списку цілком.
    const items = group.items.filter(
      (item): item is NavItem & { module: ModuleId } =>
        Boolean(item.module) && !isAlwaysOnModule(item.module),
    );
    if (items.length) sections.push({ titleKey: group.titleKey, items });
  }
  return sections;
}

/**
 * Скільки модулів ІЗ ПЕРЕМИКАЧЕМ зараз вимкнено — лічильник біля рядка
 * «Модулі інтерфейсу».
 *
 * Рахується з moduleSections(), а не довжиною збереженого списку: там можуть
 * лежати модулі, яких ця платформа не показує (вебові `health_summary`,
 * `prevention`; прибраний із меню `time_records`) або які вимкнути не можна
 * (`ideas`). Лічильник «2», а в списку жодного вимкненого перемикача —
 * читається як збій.
 */
export function disabledModuleCount(disabled: readonly string[]): number {
  return moduleSections()
    .flatMap(section => section.items)
    .filter(item => !moduleOn(disabled, item.module)).length;
}

// ─── Заглушка вимкненого розділу за маршрутом ────────────────────────────────

/**
 * Вкладки (app/(tabs)) → модуль. Ключ — те, що віддає usePathname() (групи в
 * дужках з адреси зникають, корінь вкладок — '/').
 *
 * «Сьогодні» і «Налаштування» тут не стоять: вони системні. «Час» — стоїть,
 * хоч панель його й не показує (`href: null`): у нього ведуть сайдбар,
 * «Інструменти», ActiveTimersBar і сповіщення.
 */
export const TAB_ROUTE_MODULES: Readonly<Record<string, ModuleId>> = Object.freeze({
  '/': 'tasks',
  '/index': 'tasks',
  '/explore': 'finance',
  '/health': 'health',
  '/time': 'time',
});

/**
 * Stack-екрани → модуль. Заглушку для них малює ModuleGate у app/_layout.tsx,
 * НЕ самі екрани: інакше кожен новий екран мусив би пам'ятати про гейт, і
 * перший же забутий відкривався б за прямим посиланням (push, закладка,
 * router.push з іншого розділу).
 */
export const STACK_ROUTE_MODULES: Readonly<Record<string, ModuleId>> = Object.freeze({
  '/projects': 'projects',
  '/clients': 'clients',
  '/integrations': 'integrations',
  '/calendar': 'meetings',
  '/meetings': 'meetings',
  '/notes': 'notes',
  '/workouts': 'workouts',
    "/menu": "menu",
  '/training': 'training',
  '/containers': 'containers',
  '/budget': 'budget',
  '/subscriptions': 'subscriptions',
  '/banks': 'banks',
  '/archive': 'archive',
  // Підекрани розділів, що самі є вкладками.
  '/finance-stats': 'finance',
  '/time-stats': 'time',
  '/subtasks': 'tasks',
  '/task-group': 'tasks',
});

/** Префікси Stack-маршрутів: простір проєкту і сторінки хаба «Здоров'я». */
const STACK_PREFIX_MODULES: readonly (readonly [string, ModuleId])[] = [
  ['/project/', 'projects'],
  ['/client/', 'clients'],
  ['/integrations/', 'integrations'],
  ['/health-', 'health'],
];

export interface RouteModule {
  module: ModuleId;
  /** true — вкладка з app/(tabs): заглушку малює (tabs)/_layout, а не корінь. */
  tab: boolean;
}

/**
 * Якому модулю належить поточний маршрут (null — системний або без модуля).
 *
 * Навмисно за pathname, а не за натисканням таба: у розділ потрапляють і
 * напряму — router.replace('/(tabs)') після входу, push-посилання,
 * ActiveTimersBar → /(tabs)/time, переходи з інших екранів, — і всі ці шляхи
 * мусять упертися в ту саму заглушку.
 */
export function moduleForPathname(pathname: string): RouteModule | null {
  const path = pathname.split(/[?#]/)[0] || '/';
  const tabModule = TAB_ROUTE_MODULES[path];
  if (tabModule) return { module: tabModule, tab: true };
  const stackModule = STACK_ROUTE_MODULES[path];
  if (stackModule) return { module: stackModule, tab: false };
  for (const [prefix, module] of STACK_PREFIX_MODULES) {
    if (path.startsWith(prefix)) return { module, tab: false };
  }
  return null;
}

/**
 * Модуль, заглушку якого треба показати на цьому маршруті, або null.
 * `scope` розводить двох малювальників: вкладки — (tabs)/_layout (там заглушка
 * не закриває панель табів), решта — ModuleGate у корені.
 */
export function disabledModuleForPathname(
  pathname: string,
  disabled: readonly string[],
  scope: 'tab' | 'stack',
): ModuleId | null {
  const match = moduleForPathname(pathname);
  if (!match || match.tab !== (scope === 'tab')) return null;
  return moduleOn(disabled, match.module) ? null : match.module;
}

/**
 * Чи згорнута група просто зараз.
 *
 * Раніше група з поточним розділом розгорталась примусово, і тап «згорнути»
 * на ній мовчки нічого не робив (id додавався, а група лишалась відкритою —
 * наступний тап «розгортав» уже розгорнуте). Тепер згортання слухається
 * користувача завжди, а щоб не загубити, де ви, сайдбар малює на заголовку
 * згорнутої групи крапку активного розділу ({@link groupHasActiveItem}).
 *
 * `collapsedIds` — `unknown`, бо приходить зі сховища: зіпсоване значення
 * ('nav_collapsed_groups' = null / об'єкт / рядок) раніше падало на
 * `.includes` прямо в рендері сайдбара.
 */
export function isGroupCollapsed(group: NavGroup, collapsedIds: unknown): boolean {
  if (!group.id) return false;
  return Array.isArray(collapsedIds) && collapsedIds.includes(group.id);
}

/** Чи лежить поточний розділ у групі — для крапки на згорнутому заголовку. */
export function groupHasActiveItem(group: NavGroup, pathname: string): boolean {
  return group.items.some(item => isNavItemActive(item, pathname));
}

/**
 * Збережений список згорнутих груп → чистий масив непорожніх рядків без
 * дублікатів. Будь-що інше (null, об'єкт, рядок, число) — дефолт: краще
 * один раз показати групи як для нового користувача, ніж кинути TypeError.
 * Старий формат-об'єкт `{ more: true }` читається за truthy-ключами.
 */
export function sanitizeCollapsedGroupIds(
  raw: unknown,
  fallback: readonly string[] = DEFAULT_COLLAPSED_GROUP_IDS,
): string[] {
  let source: unknown[];
  if (Array.isArray(raw)) source = raw;
  else if (raw && typeof raw === 'object') {
    source = Object.entries(raw as Record<string, unknown>).filter(([, v]) => Boolean(v)).map(([k]) => k);
  } else return [...fallback];
  const out: string[] = [];
  for (const id of source) {
    if (typeof id !== 'string') continue;
    const trimmed = id.trim();
    if (trimmed && !out.includes(trimmed)) out.push(trimmed);
  }
  return out;
}

/** Перемкнути групу. `prev` санітизується — стан міг прийти зі сховища будь-яким. */
export function toggleCollapsedGroupId(prev: unknown, id: string): string[] {
  const list = sanitizeCollapsedGroupIds(prev, []);
  if (!id) return list;
  return list.includes(id) ? list.filter(x => x !== id) : [...list, id];
}

/**
 * Чи є `route` поточним розділом.
 *
 * Порівняння не строге, бо usePathname() віддає нормалізований шлях без
 * групи-дужок: '/(tabs)/explore' у рядку адреси виглядає як '/explore'.
 * Окремо обробляється корінь вкладок — '/' і є екраном Завдань.
 */
export function isRouteActive(route: string, pathname: string): boolean {
  const normalized = route.replace('/(tabs)', '') || '/';
  if (normalized === '/') return pathname === '/' || pathname === '/index';
  return pathname === normalized;
}

// ─── Нижня панель табів ───────────────────────────────────────────────────────

/**
 * Висота нижньої панелі табів. Живе тут, а не в (tabs)/_layout, бо її мусять
 * знати двоє: сама панель і кожен екран, що додає її до нижнього відступу
 * контенту, аби останній рядок не ховався під панеллю.
 *
 * На широкому екрані панелі немає — див. useTabBarInset().
 */
export const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 88 : 68;

/**
 * Висота глобальної панелі активних таймерів (components/time/ActiveTimersBar),
 * що на телефоні стоїть просто над панеллю табів — як міні-плеєр.
 *
 * Живе поруч із TAB_BAR_HEIGHT з тієї ж причини: її мусять знати і сама
 * панель, і кожен екран вкладок, щоб останній рядок і FAB не ховались під нею.
 */
export const ACTIVE_TIMERS_BAR_HEIGHT = 52;

/**
 * Чи видно панель активних таймерів над табами.
 *
 * Лише на вузькому екрані: на широкому табів немає, і ту саму роль грає
 * картка внизу сайдбара (components/time/ActiveTimersSidebarCard).
 */
export function activeTimersBarVisible(isWide: boolean, timersCount: number): boolean {
  return !isWide && Number.isFinite(timersCount) && timersCount > 0;
}

/**
 * Скільки місця знизу з'їдають таб-бар (острівець + поле + нижній safe-area)
 * і (коли видно) панель таймерів. Чиста арифметика для useTabBarInset —
 * окремо, щоб перевірити без рендера.
 */
export function tabBarInsetFor(isWide: boolean, timersCount: number, bottomSafe = 0): number {
  if (isWide) return 0;
  return tabIslandOuterHeight(bottomSafe) + (activeTimersBarVisible(isWide, timersCount) ? ACTIVE_TIMERS_BAR_HEIGHT : 0);
}

// ─── Острівець табів (телефон, 11.2026) ───────────────────────────────────────

/**
 * Нижня панель табів телефона — «острівець»: відокремлена pill над нижнім
 * краєм із полями з боків (рішення власника 01.11.2026, «як було раніше»).
 * Панель простору проєкту (app/project/[id]/_layout) лишається на
 * TAB_BAR_HEIGHT — її острівець не стосується.
 *
 *   ┌──────────── екран ────────────┐
 *   │  ≥16 ╭─ ≤320pt, 64pt ─╮ ≥16   │
 *   │      ╰────────────────╯       │
 *   │      8pt                       │
 *   │      safe-area bottom          │
 *   └────────────────────────────────┘
 */
export const TAB_ISLAND_HEIGHT = 64;
/** МІНІМАЛЬНЕ поле острівця від бічних країв екрана (+ бічний safe-area). */
export const TAB_ISLAND_SIDE = 16;
/**
 * Максимальна ширина острівця (11.2026, «зроби вужчим»): панель більше не
 * тягнеться на всю ширину мінус 16 — вона облягає 4 вкладки (~84pt на
 * кожну) і стоїть по центру. На 390pt це ~27pt поля з кожного боку.
 */
// 11.2026 (на пристрої): вужче — 320pt за рішенням власника.
export const TAB_ISLAND_MAX_WIDTH = 320;

/**
 * Бічні відступи острівця для вікна шириною `windowW`: по центру, не ширше
 * TAB_ISLAND_MAX_WIDTH і не ближче TAB_ISLAND_SIDE до краю (+ бічний safe-area).
 */
export function tabIslandInsets(windowW: number, insetLeft = 0, insetRight = 0): { left: number; right: number } {
  const l = TAB_ISLAND_SIDE + Math.max(0, insetLeft || 0);
  const r = TAB_ISLAND_SIDE + Math.max(0, insetRight || 0);
  const room = Math.max(0, (windowW || 0) - l - r);
  const width = Math.min(TAB_ISLAND_MAX_WIDTH, room);
  const extra = (room - width) / 2;
  return { left: Math.round(l + extra), right: Math.round(r + extra) };
}
/** Проміжок між острівцем і нижнім safe-area. */
export const TAB_ISLAND_GAP = 8;

/** `bottom` острівця від нижнього краю екрана. */
export function tabIslandBottom(bottomSafe: number): number {
  return Math.max(0, bottomSafe || 0) + TAB_ISLAND_GAP;
}

/**
 * Скільки знизу займає острівець разом із полем під ним: саме стільки
 * мусить відступити вміст, щоб останній рядок не ховався під панеллю.
 */
export function tabIslandOuterHeight(bottomSafe: number): number {
  return TAB_ISLAND_HEIGHT + tabIslandBottom(bottomSafe);
}

// ─── Кольори й кегль підписів табів ───────────────────────────────────────────

/**
 * Фактичний колір тла панелі табів, ЗМІРЯНИЙ ПО ПІКСЕЛЯХ на пристрої
 * (iOS, скріншот таб-бара), а не порахований із токенів.
 *
 * Чому не порахований: під панеллю стоїть BlurView, і те, що видно, —
 * це вже результат розмиття плюс напівпрозора заливка. У темній темі
 * блюр виявився майже непрозорим (#191720), тобто своєї роботи там
 * практично не виконує.
 *
 * Живе в коді, а не лише в звіті, бо це база розрахунку контрасту:
 * тест __tests__/audit-tabbar-a11y.test.tsx рахує TAB_BAR_TINT саме проти
 * цих двох чисел. Змінили тло панелі — міняйте і тут, інакше тест охороняє
 * вже не ту сцену.
 */
export const TAB_BAR_BG_MEASURED = { light: '#F7F2FF', dark: '#191720' } as const;

/**
 * Тінт підписів та іконок панелі табів.
 *
 * Неактивні раніше задавались альфою (`rgba(80,60,120,0.45)` /
 * `rgba(255,255,255,0.35)`) і давали 2.23:1 у світлій темі та 3.21:1 у
 * темній — при нормі WCAG 4.5:1 для тексту 10–11pt і навіть нижче
 * пом'якшених 3:1 для іконок. Замінено на суцільні кольори з двох причин:
 *
 *  1. Альфа лежить поверх БЛЮРУ, тож фактичний колір підпису гуляє разом
 *     із контентом, що проїжджає під панеллю. Суцільний колір лишає
 *     змінною лише тло.
 *  2. Під 4.5:1 альфі довелося б дорости до ~0.76, а це вже не «приглушений
 *     колір», а той самий колір — сенс альфи зникає.
 *
 * Неактивні навмисно лишились МЕНШ контрастними за активні (DS v2 на
 * TAB_BAR_BG: 5.28 проти 18.9 у світлій, 8.89 проти 15.5 у темній).
 */
export const TAB_BAR_TINT = {
  // DS v2: активна вкладка — text.primary (а сама іконка — у pill
  // action.primary), неактивна — text.secondary. Знебарвлення лишилось:
  // «ви тут» тепер читається заливкою pill, а не насиченістю.
  // Паритет із вебом app/fluent.css (2026-12-19): text.primary / text.secondary.
  light: { active: '#1B1B1F', inactive: '#55555D' },
  dark:  { active: '#E4E4E7', inactive: '#B1B1B8' },
} as const;

/**
 * Тло головної панелі табів у DS v2 — суцільне surface.card, без блюру.
 * Непрозоре, тож «зміряне» й «пораховане» тло тут збігаються: контраст
 * TAB_BAR_TINT рахується і проти нього (__tests__/audit-tabbar-a11y.test.tsx).
 * TAB_BAR_BG_MEASURED вище лишається для панелі простору проєкту.
 */
export const TAB_BAR_BG = { light: '#FFFFFF', dark: '#222226' } as const;

/**
 * Кегль підпису таба. Було 10pt — найдрібніший текст застосунку.
 * 11pt — мінімум, який iOS сам використовує в таб-барі.
 */
export const TAB_LABEL_FONT_SIZE = 11;

/**
 * Стеля масштабування підпису таба під Dynamic Type.
 *
 * Нуль масштабування (так було: @react-navigation вимикає його на iOS за
 * замовчуванням) — гірше за обрізання: користувач із збільшеним шрифтом
 * не отримує нічого. Але й стеля потрібна: ширина таба ~80pt, і найдовший
 * підпис («Налаштування» в англійській — «Settings», в українській —
 * «Сьогодні») при 1.4× займає ~65pt, а при 2× вже не влазить.
 * По висоті: іконка 26 + 2 + рядок ~18.5 ≈ 46.5pt у 54pt контенту панелі.
 */
export const TAB_LABEL_MAX_FONT_SCALE = 1.4;

// ─── Ширина, доступна екрану ──────────────────────────────────────────────────

/**
 * Ширина сайдбара. Живе в маніфесті, а не в самому компоненті, з практичної
 * причини: її мусять читати хуки компонування, а імпорт із компонента тягне
 * за собою i18n і AsyncStorage — і будь-який тест, що торкається розмірів,
 * падає на відсутньому нативному модулі.
 *
 * Значення підібране під найдовшу назву українською («Трекер часу»).
 */
export const SIDEBAR_WIDTH = 232;

/**
 * Маршрути, на яких сайдбара немає навіть на широкому екрані.
 *
 * Живе тут, а не в app/_layout.tsx, бо це знання потрібне двом різним речам:
 * самому лейауту (чи малювати панель) і кожному екрану, що рахує сітку від
 * ширини (чи належать йому ті 232pt). Копія цього списку в другому місці
 * розійшлася б рівно тоді, коли додасться новий такий маршрут.
 *
 * НЕ плутати з гвардом гостя: раніше та сама константа виконувала обидві
 * ролі, і дописування сюди нового екрана мовчки робило б його
 * «авторизаційним» — тобто відкритим без входу.
 */
export const SIDEBAR_HIDDEN_ON: readonly string[] = [
  '/welcome', '/login', '/register', '/forgot-password', '/workspace', '/register-pending',
  // rc1: блокувальний екран «Оновіть застосунок» — без сайдбара.
  '/update-required',
  // Запрошення (§4, контракт §4.3) — досяжний і гостю без акаунта: сайдбар
  // особистого простору тут так само недоречний, як на /welcome чи /login.
  '/invite',
  "/menu-invite",
];

/** Чи видно сайдбар зараз. */
export function sidebarVisible(isWide: boolean, pathname: string): boolean {
  return isWide && !SIDEBAR_HIDDEN_ON.includes(pathname);
}

/**
 * Скільки ширини реально дістається екрану.
 *
 * useResponsive().width — це ширина ВІКНА, а сайдбар у app/_layout.tsx стоїть
 * у рядку поруч зі Stack, тобто ці 232pt екрану не належать. Екран, який
 * рахує сітку від width, на iPad 1194pt будує ряд на 720pt у колонці 582pt і
 * обрізає карти праворуч — саме це й сталося з Контейнерами.
 */
export function screenContentWidth(
  windowWidth: number,
  isWide: boolean,
  pathname: string,
  sidebarWidth: number,
): number {
  return sidebarVisible(isWide, pathname)
    ? Math.max(windowWidth - sidebarWidth, 0)
    : windowWidth;
}
