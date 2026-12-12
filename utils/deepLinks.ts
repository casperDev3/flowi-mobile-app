/**
 * utils/deepLinks.ts — єдина політика deep link застосунку (rc1, S3-03,
 * docs/release-rc1/deeplinks.md).
 *
 * Що сюди приходить (усе — одним рядком URL, як його віддає ОС):
 *  - universal / app link кабінету `https://app.flowi.com.ua/<розділ>/...`
 *    (`/tasks`, `/p/<id>/board?task=…`, `/` — огляд) і `/invite...`; легасі
 *    форма `/app/...` (до 2026-11 кабінет жив під префіксом `/app`; веб 308-ить
 *    її на голий шлях, а збережені на сервері сповіщення досі несуть
 *    `/app/...` у `web_link`) приймається НАЗАВЖДИ — префікс зрізається
 *    (`cabinetPathSegments`); також старий хост `api.flowi.casperdev.site`,
 *    який Caddy 301-ить;
 *  - власна схема `flowi://…` і її аліас `ftrackingapp://…` (N-1 посилання,
 *    віджети, сервер `core/notifications/registry.py`).
 *
 * Що звідси виходить — `ResolvedLink | null`:
 *  - `kind: 'app'` — маршрут expo-router + `projectId`, якщо ціль у просторі
 *    проєкту (тоді `app/open-link.tsx` перевіряє членство ДО переходу);
 *  - `kind: 'invite'` — екрани запрошень (`/invite`, `/menu-invite`,
 *    `/training-invite`) — вони самі розбираються з workspace і входом;
 *  - `null` — не наше або не потребує переписування (віджети `ftrackingapp:///…`,
 *    швидкий запис нотатки, повернення з Google OAuth, QR коробки): шлях
 *    іде в expo-router як є.
 *
 * Таблиця `WEB_TO_MOBILE_ROUTES` — кожна сторінка веб-кабінету (голий шлях,
 * `/` — огляд) → екран застосунку. Вона ж лежить у спільній фікстурі
 * (`__tests__/fixtures/deeplinks-web.json` = flowi-web-app/lib/__fixtures__/deeplinks.json):
 * веб-тест валиться на новій сторінці кабінету без рядка, мобільний — коли
 * таблиця тут розійшлась із фікстурою чи ціль не існує в `app/`.
 * Голий шлях — кабінет, лише якщо це `/` або його перший сегмент є в
 * `CABINET_TOP_SEGMENTS` (allowlist: `/login`, `/legal`, `/api`, `/c/…`,
 * `/workspace`, `/healthz`, лендинг тощо — НЕ наше, `null`). Легасі `/app/**`
 * — кабінет завжди, як раніше. Невідомий шлях кабінету → найближчий батько з
 * таблиці (без запиту), в крайньому разі — «Сьогодні».
 * Ті самі сегменти — у `app.json` (Android `pathPrefix`, `APP_LINK_PATH_PREFIXES`,
 * паритет-тест) і в AASA вебу (`flowi-web-app/lib/well-known.ts`).
 *
 * Модуль без React/expo-router/сховища (лише `canonicalCloudOrigin` з
 * api-config): його імпортує `app/+native-intent.tsx`, що виконується до
 * монтування дерева.
 */
import { canonicalCloudOrigin } from '@/store/api-config';

import { deepLinkRoute } from './pushLink';

/** Схеми застосунку: перша — канонічна (app.json `scheme[0]`). */
export const APP_SCHEMES: readonly string[] = ['flowi', 'ftrackingapp'];

/** Хости веб-кабінету, посилання з яких застосунок відкриває сам. */
export const WEB_LINK_HOSTS: readonly string[] = [
  'app.flowi.com.ua',
  // Старі адреси (identity-signing-domains.md): Caddy 301-ить їх на новий хост,
  // але скопійоване/вставлене посилання може прийти й напряму.
  'api.flowi.casperdev.site',
  'flowi.casperdev.site',
];

export const DEEP_LINK_FALLBACK_ROUTE = '/(tabs)/today';

export type DeepLinkKind = 'app' | 'invite';
/** `table` — точний рядок; `parent` — невідомий шлях, узято найближчого батька; `fallback` — «Сьогодні». */
export type DeepLinkMatch = 'table' | 'parent' | 'fallback';

export interface ResolvedLink {
  kind: DeepLinkKind;
  /** Маршрут expo-router (path + query), завжди проходить `isSafeInternalRoute`. */
  route: string;
  /** Розкодований id проєкту, якщо ціль — у просторі проєкту. */
  projectId?: string;
  match: DeepLinkMatch;
}

/**
 * Веб-кабінет (голий шлях; `/` — огляд) → мобільний маршрут. `[param]` —
 * один сегмент; статичний сегмент сильніший за `[param]`. Легасі `/app/...`
 * сюди не пишеться: префікс зрізається до пошуку (`cabinetPathSegments`).
 * Перший сегмент рядка не може бути `[param]` — інакше кабінетом став би будь-який шлях.
 */
export const WEB_TO_MOBILE_ROUTES: readonly (readonly [web: string, mobile: string])[] = [
  ['/', '/(tabs)/today'],
  ['/admin', '/admin-workspace'],
  ['/admin/inbox', '/admin-workspace'],
  ['/admin-workspace/analytics', '/admin-workspace'],
  ['/agent', '/(tabs)/today'],
  ['/banks', '/banks'],
  ['/budget', '/budget'],
  ['/calendar', '/calendar'],
  ['/clients', '/clients'],
  ['/clients/[id]', '/client/[id]'],
  ['/containers', '/containers'],
  ['/containers/print', '/containers'],
  ['/finance', '/(tabs)/explore'],
  ['/finance/subscriptions', '/subscriptions'],
  ['/health', '/(tabs)/health'],
  ['/health/activity', '/health-activity'],
  ['/health/body', '/health-body'],
  ['/health/nutrition', '/health-nutrition'],
  ['/health/profile', '/health-profile'],
  ['/health/sleep', '/health-sleep'],
  ['/health/summary', '/health-summary'],
  ['/health/vitals', '/health-vitals'],
  ['/ideas', '/feedback'],
  // «Вхідні ідеї та баги» — скринька команди (feedback-inbox.md §10.4), як `admin/inbox` реєстру.
  ['/inbox', '/admin-workspace'],
  ['/integrations', '/integrations'],
  ['/integrations/settings', '/integrations/settings'],
  ['/invites', '/invites'],
  ['/meetings', '/calendar'],
  ['/menu', '/menu'],
  ['/menu/join', '/menu-invite'],
  ['/notes', '/notes'],
  ['/notifications', '/notifications'],
  ['/notifications/verify-email', '/settings-notifications'],
  ['/p/[id]', '/project/[id]/overview'],
  ['/p/[id]/activity', '/project/[id]/activity'],
  ['/p/[id]/archive', '/project/[id]/archive'],
  ['/p/[id]/backlog', '/project/[id]/backlog'],
  ['/p/[id]/board', '/project/[id]/tasks'],
  ['/p/[id]/budget', '/project/[id]/budget'],
  ['/p/[id]/calendar', '/project/[id]/calendar'],
  ['/p/[id]/discussions', '/project/[id]/discussions'],
  ['/p/[id]/feedback', '/project/[id]/overview'],
  ['/p/[id]/integrations', '/project/[id]/integrations'],
  ['/p/[id]/integrations/settings', '/project/[id]/integrations/settings'],
  ['/p/[id]/list', '/project/[id]/tasks'],
  ['/p/[id]/meetings', '/project/[id]/meetings'],
  ['/p/[id]/members', '/project/[id]/members'],
  ['/p/[id]/my-work', '/project/[id]/my-work'],
  ['/p/[id]/notes', '/project/[id]/notes'],
  ['/p/[id]/overview', '/project/[id]/overview'],
  ['/p/[id]/settings', '/project/[id]/settings'],
  ['/p/[id]/sprints', '/project/[id]/sprints'],
  ['/p/[id]/tasks', '/project/[id]/tasks'],
  ['/p/[id]/time', '/project/[id]/time'],
  ['/p/[id]/timeline', '/project/[id]/tasks'],
  ['/p/[id]/workload', '/project/[id]/workload'],
  ['/prevention', '/health-prevention'],
  ['/projects', '/projects'],
  ['/settings', '/(tabs)/settings'],
  ['/settings/notifications', '/settings-notifications'],
  ['/tasks', '/(tabs)'],
  ['/time', '/(tabs)/time'],
  ['/training', '/training'],
  ['/training/[groupId]', '/training/[groupId]'],
  ['/training/[groupId]/activity', '/training/[groupId]'],
  ['/training/[groupId]/exercises', '/training/[groupId]/exercises'],
  ['/training/[groupId]/leaderboard', '/training/[groupId]/leaderboard'],
  ['/training/[groupId]/members', '/training/[groupId]/members'],
  ['/training/[groupId]/members/[userId]', '/training/[groupId]/member/[userId]'],
  ['/training/[groupId]/programs', '/training/[groupId]/programs'],
  ['/training/[groupId]/programs/[programId]', '/training/[groupId]/program/[programId]'],
  ['/training/[groupId]/quests', '/training/[groupId]/quests'],
  ['/training/[groupId]/settings', '/training/[groupId]'],
  ['/training/join', '/training-invite'],
  ['/training/session/[sessionId]', '/training/session/[sessionId]'],
  ['/work-teams', '/work-teams'],
  ['/work-teams/[workTeamId]', '/work-teams'],
  ['/workouts', '/workouts'],
];

/** Сегмент, під яким кабінет жив до 2026-11 (`/app/tasks`). Приймається назавжди. */
export const LEGACY_CABINET_SEGMENT = 'app';

/**
 * Перші сегменти сторінок кабінету (`tasks`, `p`, `finance`, …) — у порядку
 * таблиці, без дублікатів. Голий шлях — кабінет лише з таким першим
 * сегментом (або `/`); з цього ж списку — Android `pathPrefix` (app.json) і
 * AASA вебу.
 */
export const CABINET_TOP_SEGMENTS: readonly string[] = [
  ...new Set(
    WEB_TO_MOBILE_ROUTES.map(([web]) => web.split('/').filter(Boolean)[0]).filter((s): s is string => Boolean(s)),
  ),
];

const CABINET_TOP_SEGMENT_SET: ReadonlySet<string> = new Set(CABINET_TOP_SEGMENTS);

/**
 * Android App Links `pathPrefix` для сегмента: `/<seg>`, якщо в таблиці є
 * сторінка рівно `/<seg>` (pathPrefix `/<seg>/` її б не зловив), інакше
 * `/<seg>/` — щільніше (голий `/p` ловив би `/privacy`).
 */
export function cabinetPathPrefix(segment: string): string {
  return WEB_TO_MOBILE_ROUTES.some(([web]) => web === `/${segment}`) ? `/${segment}` : `/${segment}/`;
}

/**
 * Усі `pathPrefix` інтент-фільтра App Links у app.json (паритет-тест):
 * запрошення, легасі `/app/` і сегменти кабінету. Голого `/` немає й не буде —
 * він забрав би в браузера весь сайт (вхід, лендинг, API). Корінь `/`
 * (огляд) тому відкривається на Android у браузері.
 */
export const APP_LINK_PATH_PREFIXES: readonly string[] = [
  '/invite',
  `/${LEGACY_CABINET_SEGMENT}/`,
  ...CABINET_TOP_SEGMENTS.map(cabinetPathPrefix),
];

/**
 * Імена параметрів вебу → мобільного там, де вони різні. Веб-посилання
 * сервера (`registry.py` `web_link`) несуть `?task=` / `?meeting=`, а мобільні
 * екрани відкривають картку за `?open=`. Ключ — мобільний шаблон із таблиці.
 */
export const QUERY_ALIASES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  '/(tabs)': { task: 'open' },
  '/project/[id]/tasks': { task: 'open' },
  '/calendar': { meeting: 'open' },
  '/project/[id]/calendar': { meeting: 'open' },
};

/** Розділи простору проєкту на мобільному (`app/project/[id]/*.tsx`) — для `flowi://project/<id>/<розділ>`. */
const MOBILE_PROJECT_TABS = new Set([
  'activity', 'archive', 'backlog', 'budget', 'calendar', 'discussions', 'integrations', 'meetings',
  'members', 'more', 'my-work', 'notes', 'overview', 'settings', 'sprints', 'tasks', 'time', 'workload',
]);

function renameQuery(search: string, aliases: Readonly<Record<string, string>> | undefined): string {
  if (!aliases || !search || search === '?') return search;
  const parts = search.slice(1).split('&').map(part => {
    const eq = part.indexOf('=');
    const key = eq < 0 ? part : part.slice(0, eq);
    const to = aliases[key];
    return to ? `${to}${eq < 0 ? '' : part.slice(eq)}` : part;
  });
  return `?${parts.join('&')}`;
}

/** Маршрути запрошень: екран сам перевіряє workspace/вхід, членство тут не потрібне. */
const INVITE_ROUTES = new Set(['/invite', '/menu-invite', '/training-invite']);

const PARSE_BASE = 'https://flowi.invalid';

/**
 * Безпечний внутрішній шлях — ТІ САМІ правила, що `safeNextPath` вебу
 * (flowi-web-app/lib/deep-links.ts; спільна фікстура `next`): один початковий
 * `/`, без `//` і `\`, без закодованого `%2F`/`%5C` одразу за ним, без
 * керівних символів і пробілів по краях, той самий origin після розбору.
 */
export function isSafeInternalRoute(raw: unknown): raw is string {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > 2048) return false;
  if (raw !== raw.trim()) return false;
  if (/[\u0000-\u001f\u007f]/.test(raw)) return false;
  if (!raw.startsWith('/')) return false;
  if (raw.startsWith('//') || raw.includes('\\')) return false;
  if (/^\/(%2f|%5c)/i.test(raw)) return false;
  try {
    return new URL(raw, PARSE_BASE).origin === PARSE_BASE;
  } catch {
    return false;
  }
}

/** Те саме, що `safeNextPath` на вебі: нормалізований шлях або null. */
export function safeInternalRoute(raw: unknown): string | null {
  if (!isSafeInternalRoute(raw)) return null;
  const u = new URL(raw, PARSE_BASE);
  return `${u.pathname}${u.search}${u.hash}`;
}

interface CompiledRoute {
  web: readonly string[];
  mobile: string;
}

const COMPILED: readonly CompiledRoute[] = WEB_TO_MOBILE_ROUTES.map(([web, mobile]) => ({
  web: web.split('/').filter(Boolean),
  mobile,
}));

/**
 * Точний збіг; з кількох — найконкретніший (менше `[param]`): статичний
 * `/training/join` мусить перемогти `/training/[groupId]`.
 */
function matchRoute(segments: readonly string[]): { mobile: string; params: Record<string, string> } | null {
  let best: { mobile: string; params: Record<string, string>; dynamic: number } | null = null;
  for (const route of COMPILED) {
    if (route.web.length !== segments.length) continue;
    const params: Record<string, string> = {};
    let ok = true;
    for (let i = 0; i < segments.length; i += 1) {
      const pattern = route.web[i];
      if (pattern.startsWith('[') && pattern.endsWith(']')) {
        params[pattern.slice(1, -1)] = segments[i];
      } else if (pattern !== segments[i]) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    const dynamic = Object.keys(params).length;
    if (!best || dynamic < best.dynamic) best = { mobile: route.mobile, params, dynamic };
  }
  return best ? { mobile: best.mobile, params: best.params } : null;
}

function fillPattern(pattern: string, params: Record<string, string>): string {
  return pattern.replace(/\[([^\]]+)\]/g, (_, name: string) => params[name] ?? '');
}

function safeDecode(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function projectIdOf(route: string): string | undefined {
  const m = /^\/project\/([^/?#]+)/.exec(route);
  if (!m) return undefined;
  return safeDecode(m[1]) ?? undefined;
}

/**
 * `ws` запрошення зі старою адресою Flowi Cloud → нова (той самий workspace;
 * N-1 клієнти мінтять `ws` зі свого хоста). Робиться ТУТ, один раз для всіх
 * екранів запрошень: `app/invite.tsx`, `/menu-invite`, `/training/invite`
 * беруть `ws` прямо з параметрів маршруту, і без цього новий білд бачив би
 * «інший workspace» і пропонував вихід зі стиранням даних. Інші параметри
 * не перекодовуються.
 */
function canonicalizeInviteWs(route: string): string {
  const q = route.indexOf('?');
  if (q < 0) return route;
  const parts = route.slice(q + 1).split('&').map(part => {
    if (!part.startsWith('ws=')) return part;
    const value = safeDecode(part.slice(3).replace(/\+/g, ' '));
    if (value === null) return part;
    const canonical = canonicalCloudOrigin(value);
    return canonical === value ? part : `ws=${encodeURIComponent(canonical)}`;
  });
  return `${route.slice(0, q)}?${parts.join('&')}`;
}

function finish(kind: DeepLinkKind, rawRoute: string, match: DeepLinkMatch): ResolvedLink | null {
  const isInvite = INVITE_ROUTES.has(rawRoute.split('?', 1)[0]);
  const route = isInvite ? canonicalizeInviteWs(rawRoute) : rawRoute;
  if (!isSafeInternalRoute(route)) return null;
  const effectiveKind: DeepLinkKind = isInvite ? 'invite' : kind;
  const projectId = effectiveKind === 'app' ? projectIdOf(route) : undefined;
  return projectId !== undefined ? { kind: effectiveKind, route, projectId, match } : { kind: effectiveKind, route, match };
}

/**
 * Сегменти шляху кабінету БЕЗ легасі-префікса або null, якщо це не кабінет.
 *  - `/app`, `/app/`, `/app/x/…` — легасі: префікс зрізається рівно одним
 *    сегментом (`/apple`, `/apps` — не він), і шлях — кабінет ЗАВЖДИ, як
 *    до переїзду (невідомий `/app/brand-new` → «Сьогодні»);
 *  - голий шлях — кабінет, лише якщо це `/` або перший сегмент є в
 *    `CABINET_TOP_SEGMENTS`. `/login`, `/register`, `/forgot-password`,
 *    `/workspace`, `/legal`, `/api/…`, `/.well-known/…`, `/c/…`, `/healthz`,
 *    лендинг і будь-яка нова публічна сторінка — НЕ кабінет.
 */
export function cabinetPathSegments(pathname: string): string[] | null {
  if (!pathname.startsWith('/')) return null;
  const segments = pathname.split('/').filter(Boolean);
  if (segments[0] === LEGACY_CABINET_SEGMENT) return segments.slice(1);
  if (segments.length === 0 || CABINET_TOP_SEGMENT_SET.has(segments[0])) return segments;
  return null;
}

/**
 * Веб-шлях кабінету (голий `/p/<id>/board` або легасі `/app/p/<id>/board`,
 * вже percent-encoded, як у `URL.pathname`) → мобільний маршрут. Точний рядок
 * зберігає запит (`?open=`, `?space=` …), батько/фолбек — ні (запит батькові
 * нічого не каже). Не кабінет (`cabinetPathSegments`) → null.
 */
export function resolveWebAppPath(pathname: string, search = ''): ResolvedLink | null {
  const segments = cabinetPathSegments(pathname);
  if (!segments) return null;
  if (segments.some(s => safeDecode(s) === null || s === '..' || s === '.')) return null;
  const exact = matchRoute(segments);
  if (exact) return finish('app', fillPattern(exact.mobile, exact.params) + renameQuery(search, QUERY_ALIASES[exact.mobile]), 'table');
  // До n = 0 включно: корінь `/` — рядок таблиці з нулем сегментів.
  for (let n = segments.length - 1; n >= 0; n -= 1) {
    const parent = matchRoute(segments.slice(0, n));
    if (parent) return finish('app', fillPattern(parent.mobile, parent.params), 'parent');
  }
  return finish('app', DEEP_LINK_FALLBACK_ROUTE, 'fallback');
}

const SCHEME_RE = /^([a-z][a-z0-9+.-]*):/i;

/** Розбір будь-якого вхідного URL за політикою вище. Ніколи не кидає. */
export function resolveIncomingLink(input: string | null | undefined): ResolvedLink | null {
  try {
    if (typeof input !== 'string') return null;
    const raw = input.trim();
    const scheme = SCHEME_RE.exec(raw)?.[1]?.toLowerCase();
    if (!scheme) return null;

    if (scheme === 'https' || scheme === 'http') {
      const url = new URL(raw);
      if (!WEB_LINK_HOSTS.includes(url.hostname.toLowerCase())) return null;
      const path = url.pathname.replace(/\/+$/, '') || '/';
      if (path === '/invite') return finish('invite', `/invite${url.search}`, 'table');
      if (path === '/invite/menu') return finish('invite', `/menu-invite${url.search}`, 'table');
      if (path === '/invite/training') return finish('invite', `/training-invite${url.search}`, 'table');
      // Запрошення — лише голі `/invite*` (вище, ДО зрізання легасі `/app`);
      // решта — кабінет або не наше (`cabinetPathSegments`).
      return resolveWebAppPath(path, url.search);
    }

    if (!APP_SCHEMES.includes(scheme)) return null;
    const afterScheme = raw.slice(scheme.length + 1);
    const tripleSlash = afterScheme.startsWith('///');
    const rest = afterScheme.replace(/^\/+/, '').replace(/^--\//, '');
    const qIndex = rest.indexOf('?');
    const pathPart = (qIndex >= 0 ? rest.slice(0, qIndex) : rest).split('#')[0].replace(/\/+$/, '');
    const query = qIndex >= 0 ? `?${rest.slice(qIndex + 1).split('#')[0]}` : '';

    if (pathPart === 'invite' || pathPart === 'menu-invite' || pathPart === 'training-invite') {
      return finish('invite', `/${pathPart}${query}`, 'table');
    }
    // `ftrackingapp:///time`, `:///explore?create=1` … — віджети й швидкі дії
    // ведуть просто на файл-маршрут; expo-router розбере їх сам.
    if (tripleSlash) return null;
    // `flowi://project/<id>/<розділ>` (Maestro, ручні посилання) — розділ, якого
    // реєстр сервера не знає (notes, time…), йде прямо в цей розділ, а не
    // фолбеком реєстру на Огляд.
    const projectTab = /^project\/([^/?#]+)\/([a-z-]+)$/.exec(pathPart);
    if (projectTab && MOBILE_PROJECT_TABS.has(projectTab[2])) {
      return finish('app', `/project/${projectTab[1]}/${projectTab[2]}${query}`, 'table');
    }
    const registry = deepLinkRoute(`ftrackingapp://${rest}`);
    return registry ? finish('app', registry, 'table') : null;
  } catch {
    return null;
  }
}

// ─── Доступ до цілі (app/open-link.tsx) ─────────────────────────────────────

export type DeepLinkAccess =
  /** Відкрити одразу. */
  | { action: 'open' }
  /** Людина зараз в ІНШОМУ просторі проєкту — спершу аркуш «Відкрити в просторі B?». */
  | { action: 'confirm-switch' }
  /** Не учасник — екран «Немає доступу» без жодних даних цілі. */
  | { action: 'no-access' };

/**
 * Чисте рішення «відкривати чи ні». `memberProjectIds` — проєкти, де людина
 * учасник ЗАРАЗ (свіжий `GET /projects/` ∪ локальні, ще не вивантажені);
 * `activeProjectId` — простір, у якому людина просто зараз (null — особисте).
 * Особиста ціль (без `projectId`) — завжди 'open': в особистому просторі
 * чужого не буває, а вхід у нього з проєкту — звичайна навігація.
 */
/**
 * Проти чого перевіряти членство. Свіжий `GET /projects/` вдався → ЛИШЕ він:
 * локальний масив `projects` ще тримає проєкт, з якого людину щойно
 * видалили (його чистить лише синк проєкту на 403), і з ним відкликаний
 * доступ «відкривався» б. Не вдалося (офлайн/сервер) → кеш ∪ локальні, бо
 * без мережі кращого джерела нема (і даних з сервера тоді теж не буде).
 */
export function memberProjectIdsFor(
  freshServerIds: readonly string[] | null,
  cachedOrLocalIds: ReadonlySet<string>,
): ReadonlySet<string> {
  return freshServerIds ? new Set(freshServerIds) : cachedOrLocalIds;
}

export function decideDeepLinkAccess(
  intent: { projectId?: string },
  memberProjectIds: ReadonlySet<string>,
  activeProjectId: string | null,
): DeepLinkAccess {
  if (intent.projectId === undefined) return { action: 'open' };
  if (!memberProjectIds.has(intent.projectId)) return { action: 'no-access' };
  if (activeProjectId && activeProjectId !== intent.projectId) return { action: 'confirm-switch' };
  return { action: 'open' };
}
