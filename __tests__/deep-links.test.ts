/**
 * rc1 deep-link policy (docs/release-rc1/deeplinks.md).
 *
 * Фікстура `fixtures/deeplinks-web.json` — побайтова копія
 * flowi-web-app/lib/__fixtures__/deeplinks.json (веб-тест перевіряє, що
 * кожна сторінка кабінету має рядок у `routes`). Тут:
 *  - таблиця utils/deepLinks.ts == `routes` фікстури (голі шляхи кабінету);
 *  - кожна мобільна ціль таблиці — справжній файл у `app/`;
 *  - кожен `cases` розбирається рівно так, як записано;
 *  - кожен рядок таблиці: гола форма == легасі `/app/...` (з запитом і без);
 *    не-кабінетні голі шляхи (`/login`, `/api/…`, `/c/…`, `/apple`) → null;
 *  - Android `pathPrefix` у app.json == {/invite, /app/} ∪ сегменти кабінету;
 *  - `next` — ті самі правила безпечного шляху, що й веб `safeNextPath`;
 *  - +native-intent: що повертає для кожного виду посилання;
 *  - намір переживає вхід (TTL, одноразовість, битий маршрут зі сховища).
 */
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

import fixture from './fixtures/deeplinks-web.json';

const mockStore = new Map<string, unknown>();
jest.mock('@/store/storage', () => ({
  loadData: jest.fn(async (key: string, fallback: unknown) => (mockStore.has(key) ? mockStore.get(key) : fallback)),
  saveData: jest.fn(async (key: string, value: unknown) => { mockStore.set(key, value); }),
}));
jest.mock('@/store/note-capture', () => ({
  isNoteCaptureLink: (p: string) => /notes\?(capture|create)=1/.test(p),
  requestNoteCapture: jest.fn(),
}));

import { redirectSystemPath } from '@/app/+native-intent';
import {
  __resetDeepLinkIntentForTests,
  DEEP_LINK_INTENT_TTL_MS,
  getDeepLinkIntent,
  PENDING_DEEP_LINK_KEY,
  peekDeepLinkIntentSync,
  setDeepLinkIntent,
  takeDeepLinkIntent,
} from '@/store/deep-link-intent';
import { parseInviteLink } from '@/store/invite-link';
import {
  APP_LINK_PATH_PREFIXES,
  CABINET_TOP_SEGMENTS,
  cabinetPathSegments,
  decideDeepLinkAccess,
  memberProjectIdsFor,
  DEEP_LINK_FALLBACK_ROUTE,
  QUERY_ALIASES,
  resolveIncomingLink,
  safeInternalRoute,
  WEB_TO_MOBILE_ROUTES,
} from '@/utils/deepLinks';
import { deepLinkRoute } from '@/utils/pushLink';

const ROOT = join(__dirname, '..');
const HOST = 'https://app.flowi.com.ua';

describe('таблиця маршрутів', () => {
  test('збігається з фікстурою (спільна з вебом)', () => {
    expect(WEB_TO_MOBILE_ROUTES.map(([web, mobile]) => ({ web, mobile }))).toEqual(fixture.routes);
    expect(DEEP_LINK_FALLBACK_ROUTE).toBe(fixture.fallback);
  });

  test('кожна мобільна ціль існує в app/', () => {
    const fileFor = (route: string): string[] => {
      const clean = route.replace(/^\//, '');
      if (clean === '(tabs)') return ['app/(tabs)/index.tsx'];
      return [`app/${clean}.tsx`, `app/${clean}/index.tsx`];
    };
    const missing = [...new Set(fixture.routes.map(r => r.mobile))]
      .filter(route => !fileFor(route).some(f => existsSync(join(ROOT, f))));
    expect(missing).toEqual([]);
  });

  test('фікстура побайтово = вебова (якщо репо поруч)', () => {
    const web = join(ROOT, '..', 'flowi-web-app', 'lib', '__fixtures__', 'deeplinks.json');
    if (!existsSync(web)) return;
    expect(readFileSync(join(__dirname, 'fixtures', 'deeplinks-web.json'), 'utf8')).toBe(readFileSync(web, 'utf8'));
  });
});

describe('resolveIncomingLink — cases фікстури', () => {
  test.each(fixture.cases.map(c => [c.name, c] as const))('%s', (_name, c) => {
    expect(resolveIncomingLink(c.url)).toEqual(c.expect);
  });
});

describe('кожен рядок таблиці: гола форма і легасі /app дають те саме', () => {
  const INVITE_SCREENS = new Set(['/invite', '/menu-invite', '/training-invite']);
  const fill = (pattern: string) => pattern.replace(/\[([^\]]+)\]/g, (_, name: string) => `x-${name}`);
  const rows = WEB_TO_MOBILE_ROUTES.map(([web, mobile]) => ({ web, bare: fill(web), route: fill(mobile), mobile }));

  test.each(rows.map(r => [r.web, r] as const))('%s', (_web, r) => {
    const kind = INVITE_SCREENS.has(r.route) ? 'invite' : 'app';
    const projectId = kind === 'app' ? /^\/project\/([^/]+)/.exec(r.route)?.[1] : undefined;
    const expected = (route: string) =>
      projectId !== undefined ? { kind, route, projectId, match: 'table' } : { kind, route, match: 'table' };
    const legacy = r.bare === '/' ? '/app' : `/app${r.bare}`;
    // Без запиту: гола, легасі, легасі з кінцевим `/`.
    for (const path of [r.bare, legacy, `${legacy}/`]) {
      expect(resolveIncomingLink(`${HOST}${path}`)).toEqual(expected(r.route));
    }
    // Запит зберігається (і перейменовується за QUERY_ALIASES) в обох формах.
    const aliases = QUERY_ALIASES[r.mobile] ?? {};
    const renamed = Object.keys(aliases).map(k => `${aliases[k]}=5`).concat('q=1').join('&');
    const search = `?${Object.keys(aliases).map(k => `${k}=5`).concat('q=1').join('&')}`;
    for (const path of [r.bare, legacy]) {
      expect(resolveIncomingLink(`${HOST}${path}${search}`)).toEqual(expected(`${r.route}?${renamed}`));
    }
  });
});

describe('голі шляхи і легасі /app — окремі випадки', () => {
  const at = (path: string) => resolveIncomingLink(`${HOST}${path}`);

  test('легасі /app з запитом (старі листи, збережені web_link)', () => {
    expect(at('/app/tasks?task=5')).toEqual({ kind: 'app', route: '/(tabs)?open=5', match: 'table' });
    expect(at('/app/p/12/board?task=3')).toEqual({ kind: 'app', route: '/project/12/tasks?open=3', projectId: '12', match: 'table' });
    expect(at('/app/meetings?meeting=m1')).toEqual({ kind: 'app', route: '/calendar?open=m1', match: 'table' });
  });

  test('корінь: /, без слеша, /app, /app/ → «Сьогодні»', () => {
    const today = { kind: 'app', route: DEEP_LINK_FALLBACK_ROUTE, match: 'table' };
    expect(at('/')).toEqual(today);
    expect(resolveIncomingLink(HOST)).toEqual(today);
    expect(at('/app')).toEqual(today);
    expect(at('/app/')).toEqual(today);
  });

  test('невідома сторінка відомого розділу → батько; невідомий легасі → «Сьогодні»', () => {
    expect(at('/tasks/brand-new?x=1')).toEqual({ kind: 'app', route: '/(tabs)', match: 'parent' });
    expect(at('/p/p1/team')).toEqual({ kind: 'app', route: '/project/p1/overview', projectId: 'p1', match: 'parent' });
    expect(at('/admin/requests')).toEqual({ kind: 'app', route: '/admin-workspace', match: 'parent' });
    expect(at('/app/brand-new')).toEqual({ kind: 'app', route: DEEP_LINK_FALLBACK_ROUTE, match: 'parent' });
    expect(at('/app/login')).toEqual({ kind: 'app', route: DEEP_LINK_FALLBACK_ROUTE, match: 'parent' });
  });

  test('запрошення — лише голі /invite*: легасі /app/invite не стає запрошенням', () => {
    expect(at('/invite?ws=x&p=p1&t=tok')).toMatchObject({ kind: 'invite', route: '/invite?ws=x&p=p1&t=tok' });
    expect(at('/app/invite?ws=x&p=p1&t=tok')).toEqual({ kind: 'app', route: DEEP_LINK_FALLBACK_ROUTE, match: 'parent' });
    expect(at('/menu/join?t=tok')).toEqual({ kind: 'invite', route: '/menu-invite?t=tok', match: 'table' });
    expect(at('/app/menu/join?t=tok')).toEqual({ kind: 'invite', route: '/menu-invite?t=tok', match: 'table' });
  });

  test('старий хост — і гола, і легасі форма', () => {
    expect(resolveIncomingLink('https://api.flowi.casperdev.site/tasks?task=t1')).toEqual({ kind: 'app', route: '/(tabs)?open=t1', match: 'table' });
    expect(resolveIncomingLink('https://flowi.casperdev.site/app/p/p1')).toEqual({ kind: 'app', route: '/project/p1/overview', projectId: 'p1', match: 'table' });
  });

  test.each([
    '/login', '/login?next=%2Ftasks', '/register', '/forgot-password', '/workspace?next=%2Fp%2Fp1',
    '/legal', '/legal/terms', '/api/workspace/', '/api/p/1', '/.well-known/apple-app-site-association',
    '/.well-known/assetlinks.json', '/c/ws1/abc', '/healthz', '/landing', '/privacy', '/terms', '/contact',
    '/brand-new', '/apple', '/apple/tasks', '/apps', '/apps/tasks', '/Tasks', '/%61pp/tasks',
  ])('не кабінет: %s → null', path => {
    expect(at(path)).toBeNull();
  });

  test('cabinetPathSegments: зрізає рівно сегмент /app', () => {
    expect(cabinetPathSegments('/app')).toEqual([]);
    expect(cabinetPathSegments('/app/')).toEqual([]);
    expect(cabinetPathSegments('/app/p/1')).toEqual(['p', '1']);
    expect(cabinetPathSegments('/app/app/tasks')).toEqual(['app', 'tasks']); // лише один раз
    expect(cabinetPathSegments('/')).toEqual([]);
    expect(cabinetPathSegments('/p/1/board')).toEqual(['p', '1', 'board']);
    expect(cabinetPathSegments('/apple')).toBeNull();
    expect(cabinetPathSegments('/apps/tasks')).toBeNull();
    expect(cabinetPathSegments('tasks')).toBeNull();
    expect(cabinetPathSegments('')).toBeNull();
  });
});

describe('Android App Links (app.json) == сегменти кабінету', () => {
  type IntentData = { scheme?: string; host?: string; pathPrefix?: string };
  type IntentFilter = { action: string; autoVerify?: boolean; data: IntentData[]; category: string[] };
  const appJson = JSON.parse(readFileSync(join(ROOT, 'app.json'), 'utf8'));
  const appLinks = (appJson.expo.android.intentFilters as IntentFilter[]).filter(f => f.autoVerify);

  test('один verified-фільтр VIEW, лише https і хост кабінету', () => {
    expect(appLinks).toHaveLength(1);
    const [f] = appLinks;
    expect(f.action).toBe('VIEW');
    expect(f.category).toEqual(expect.arrayContaining(['BROWSABLE', 'DEFAULT']));
    expect([...new Set(f.data.map(d => d.scheme))]).toEqual(['https']);
    expect([...new Set(f.data.map(d => d.host))]).toEqual(['app.flowi.com.ua']);
    // Кожен рядок обмежений pathPrefix: рядок без нього (чи з `/`) забрав би весь сайт.
    expect(f.data.every(d => typeof d.pathPrefix === 'string' && d.pathPrefix !== '/')).toBe(true);
  });

  test("pathPrefix = {'/invite', '/app/'} ∪ перший сегмент кожного некореневого рядка таблиці", () => {
    const fromTable = new Set<string>();
    for (const [web] of WEB_TO_MOBILE_ROUTES) {
      const first = web.split('/').filter(Boolean)[0];
      if (!first) continue;
      // Є сторінка рівно `/<seg>` → `/<seg>`; лише вкладені (`/p/[id]`) → `/<seg>/`.
      fromTable.add(WEB_TO_MOBILE_ROUTES.some(([w]) => w === `/${first}`) ? `/${first}` : `/${first}/`);
    }
    const expected = new Set(['/invite', '/app/', ...fromTable]);
    const actual = appLinks.flatMap(f => f.data.map(d => d.pathPrefix as string));
    expect(actual).toHaveLength(new Set(actual).size);
    expect(new Set(actual)).toEqual(expected);
    expect(new Set(APP_LINK_PATH_PREFIXES)).toEqual(expected);
  });

  test('CABINET_TOP_SEGMENTS — перші сегменти таблиці, без [param] і без легасі app', () => {
    const firsts = WEB_TO_MOBILE_ROUTES.map(([w]) => w.split('/').filter(Boolean)[0]).filter(Boolean);
    expect(new Set(CABINET_TOP_SEGMENTS)).toEqual(new Set(firsts));
    expect(CABINET_TOP_SEGMENTS).toHaveLength(new Set(firsts).size);
    expect(CABINET_TOP_SEGMENTS.some(s => s.startsWith('['))).toBe(false);
    expect(CABINET_TOP_SEGMENTS).not.toContain('app');
  });

  test('публічні сторінки сайту: префікси ловлять лише відомий /healthz (застосунок віддасть null)', () => {
    const PUBLIC = ['/login', '/register', '/forgot-password', '/workspace', '/legal', '/api/x', '/.well-known/x',
      '/c/ws/slug', '/landing', '/privacy', '/terms', '/contact', '/healthz', '/'];
    for (const p of PUBLIC) expect(CABINET_TOP_SEGMENTS).not.toContain(p.split('/')[1]);
    expect(PUBLIC.filter(p => APP_LINK_PATH_PREFIXES.some(pre => p.startsWith(pre)))).toEqual(['/healthz']);
  });
});

describe('безпечний внутрішній шлях — ті самі правила, що веб safeNextPath', () => {
  test.each(fixture.next.map(c => [JSON.stringify(c.input), c] as const))('%s', (_name, c) => {
    expect(safeInternalRoute(c.input)).toBe(c.expect);
  });
});

describe('схема flowi:// і аліас ftrackingapp://', () => {
  test('реєстр сервера розбирається з обома префіксами', () => {
    expect(deepLinkRoute('flowi://project/p1/task/t1')).toBe(deepLinkRoute('ftrackingapp://project/p1/task/t1'));
    expect(deepLinkRoute('flowi://meeting/m1')).toBe('/calendar?open=m1');
  });
  test('parseInviteLink приймає flowi:// і канонізує стару адресу Cloud', () => {
    expect(parseInviteLink('flowi://invite?ws=https%3A%2F%2Fapi.flowi.com.ua&p=p1&t=tok')).toEqual({ ws: 'https://api.flowi.com.ua', projectId: 'p1', token: 'tok' });
    expect(parseInviteLink('https://app.flowi.com.ua/invite?ws=https%3A%2F%2Fapi.flowi.casperdev.site&p=p1&t=tok')?.ws).toBe('https://api.flowi.com.ua');
    expect(parseInviteLink('ftrackingapp://invite?ws=https%3A%2F%2Fself.example&p=p1&t=tok')?.ws).toBe('https://self.example');
  });
});

describe('+native-intent', () => {
  beforeEach(() => { mockStore.clear(); __resetDeepLinkIntentForTests(); });

  test('сторінка кабінету (гола) → /open-link + намір', () => {
    expect(redirectSystemPath({ path: 'https://app.flowi.com.ua/p/p1/board?task=t7', initial: true })).toBe('/open-link');
    expect(peekDeepLinkIntentSync()).toMatchObject({ route: '/project/p1/tasks?open=t7', projectId: 'p1' });
  });

  test('сторінка кабінету (легасі /app) → /open-link + намір', () => {
    expect(redirectSystemPath({ path: 'https://app.flowi.com.ua/app/p/p1/tasks?open=t7', initial: true })).toBe('/open-link');
    expect(peekDeepLinkIntentSync()).toMatchObject({ route: '/project/p1/tasks?open=t7', projectId: 'p1' });
  });

  test('корінь кабінету → /open-link → «Сьогодні»', () => {
    expect(redirectSystemPath({ path: 'https://app.flowi.com.ua/', initial: true })).toBe('/open-link');
    expect(peekDeepLinkIntentSync()).toMatchObject({ route: DEEP_LINK_FALLBACK_ROUTE });
  });

  test('запрошення → одразу екран запрошення, без наміру', () => {
    expect(redirectSystemPath({ path: 'https://app.flowi.com.ua/invite/menu?ws=x&t=tok', initial: false })).toBe('/menu-invite?ws=x&t=tok');
    expect(redirectSystemPath({ path: 'flowi://invite?ws=x&p=p1&t=tok', initial: false })).toBe('/invite?ws=x&p=p1&t=tok');
    expect(peekDeepLinkIntentSync()).toBeNull();
  });

  test('віджети, OAuth, QR і чужі хости — без змін', () => {
    for (const path of [
      'ftrackingapp:///time', 'ftrackingapp://integrations/google?gcal=connected', 'ftrackingapp://c/ws/abc',
      'https://evil.example/app/p/1', 'https://evil.example/p/1', '/calendar', '/tasks',
      'https://app.flowi.com.ua/login?next=%2Ftasks', 'https://app.flowi.com.ua/c/ws/abc',
    ]) {
      expect(redirectSystemPath({ path, initial: false })).toBe(path);
    }
    expect(peekDeepLinkIntentSync()).toBeNull();
  });

  test('швидкий запис нотатки — як раніше', () => {
    expect(redirectSystemPath({ path: 'ftrackingapp:///notes?capture=1', initial: true })).toBe('/');
    expect(redirectSystemPath({ path: 'ftrackingapp:///notes?capture=1', initial: false })).toBe('');
  });
});

describe('намір переживає вхід', () => {
  beforeEach(() => { mockStore.clear(); __resetDeepLinkIntentForTests(); });

  test('зберігається у сховище й читається після «перезапуску»', async () => {
    setDeepLinkIntent({ route: '/project/p1/overview', projectId: 'p1' }, 1_000);
    await Promise.resolve();
    __resetDeepLinkIntentForTests(); // процес убито між посиланням і входом
    expect(await getDeepLinkIntent(2_000)).toMatchObject({ route: '/project/p1/overview', projectId: 'p1' });
  });

  test('одноразовий: take забирає і стирає', async () => {
    setDeepLinkIntent({ route: '/notes' }, 1_000);
    expect(await takeDeepLinkIntent(1_500)).toMatchObject({ route: '/notes' });
    expect(await takeDeepLinkIntent(1_600)).toBeNull();
    expect(mockStore.get(PENDING_DEEP_LINK_KEY)).toBeNull();
  });

  test('протухає за TTL', async () => {
    setDeepLinkIntent({ route: '/notes' }, 1_000);
    expect(await getDeepLinkIntent(1_000 + DEEP_LINK_INTENT_TTL_MS + 1)).toBeNull();
  });

  test('битий/зовнішній маршрут зі сховища ігнорується', async () => {
    mockStore.set(PENDING_DEEP_LINK_KEY, { route: '//evil.example', receivedAt: Date.now() });
    expect(await getDeepLinkIntent()).toBeNull();
    expect(setDeepLinkIntent({ route: 'https://evil.example' })).toBeNull();
  });
});

describe('доступ до цілі', () => {
  const members = new Set(['pA', 'pB']);
  test('особиста ціль — відкрити', () => {
    expect(decideDeepLinkAccess({}, members, 'pA')).toEqual({ action: 'open' });
  });
  test('не учасник — «Немає доступу»', () => {
    expect(decideDeepLinkAccess({ projectId: 'pX' }, members, null)).toEqual({ action: 'no-access' });
    expect(decideDeepLinkAccess({ projectId: 'pX' }, members, 'pA')).toEqual({ action: 'no-access' });
  });
  test('учасник в іншому просторі — аркуш перемикання', () => {
    expect(decideDeepLinkAccess({ projectId: 'pB' }, members, 'pA')).toEqual({ action: 'confirm-switch' });
  });
  test('свіжий список сервера сильніший за локальний (відкликаний доступ)', () => {
    const localStillHasIt = new Set(['pA', 'pRevoked']);
    expect(decideDeepLinkAccess({ projectId: 'pRevoked' }, memberProjectIdsFor(['pA'], localStillHasIt), null)).toEqual({ action: 'no-access' });
    // Офлайн (сервер не відповів) — лише тоді кеш ∪ локальні.
    expect(decideDeepLinkAccess({ projectId: 'pRevoked' }, memberProjectIdsFor(null, localStillHasIt), null)).toEqual({ action: 'open' });
  });
  test('учасник з особистого чи того самого простору — відкрити', () => {
    expect(decideDeepLinkAccess({ projectId: 'pB' }, members, null)).toEqual({ action: 'open' });
    expect(decideDeepLinkAccess({ projectId: 'pB' }, members, 'pB')).toEqual({ action: 'open' });
  });
});
