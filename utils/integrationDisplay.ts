/**
 * utils/integrationDisplay.ts — опції відображення дзеркального WS-проєкту
 * (docs/specs/worksection-2way.md §I, §M у flowi-server-app).
 *
 * Чисті функції, без React і сховища. Ті самі кейси, що й у веб
 * `lib/integration-display.ts` (контракт дублюється, а не ділиться).
 *
 * Джерело даних — `ProjectSummary.integration` (кеш `workspace_projects`), тож
 * офлайн опції відображення працюють з останнього відомого зведення.
 */

export type WsDisplayFilter = 'all' | 'mine';
export type WsDefaultView = 'list' | 'kanban' | 'timeline';
export type WsCardField = 'assignee' | 'deadline' | 'priority' | 'status' | 'wsLink' | 'externalPriority';
export type WsSurface = 'tasks' | 'home' | 'calendar';

export interface WsDisplay {
  filter: WsDisplayFilter;
  defaultView: WsDefaultView;
  showInTasks: boolean;
  showInHome: boolean;
  showInCalendar: boolean;
  cardFields: WsCardField[];
}

export const WS_CARD_FIELDS: readonly WsCardField[] = Object.freeze(['assignee', 'deadline', 'priority', 'status', 'wsLink', 'externalPriority']);
/** Типові поля картки (I1): усі, крім сирого WS-пріоритету. */
export const DEFAULT_CARD_FIELDS: readonly WsCardField[] = Object.freeze(['assignee', 'deadline', 'priority', 'status', 'wsLink']);

export const DEFAULT_WS_DISPLAY: Readonly<WsDisplay> = Object.freeze({
  filter: 'all',
  defaultView: 'list',
  showInTasks: true,
  showInHome: true,
  showInCalendar: true,
  cardFields: [...DEFAULT_CARD_FIELDS],
});

/** `_project_summary.integration` (M1). */
export interface ProjectIntegrationSummary {
  provider: 'worksection' | string;
  connectionId: string;
  sourceId: string;
  label: string;
  url?: string;
  state: 'active' | 'retry' | 'attention' | 'disconnected' | string;
  errorCode?: string;
  conflicts?: number;
  display?: Partial<WsDisplay> | null;
  wsEditors?: string[];
  isAccountOwner?: boolean;
}

export type SummaryByProject = Readonly<Record<string, ProjectIntegrationSummary | null | undefined>>;

/** Повний `display` з часткового/зіпсованого: невідомі ключі й значення — типові. */
export function normalizeDisplay(raw: unknown): WsDisplay {
  const d = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
  const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);
  const fields = Array.isArray(d.cardFields)
    ? WS_CARD_FIELDS.filter(f => (d.cardFields as unknown[]).includes(f))
    : [...DEFAULT_CARD_FIELDS];
  return {
    filter: d.filter === 'mine' ? 'mine' : 'all',
    defaultView: d.defaultView === 'kanban' || d.defaultView === 'timeline' ? d.defaultView : 'list',
    showInTasks: bool(d.showInTasks, true),
    showInHome: bool(d.showInHome, true),
    showInCalendar: bool(d.showInCalendar, true),
    cardFields: fields,
  };
}

/** Зведення дзеркала Worksection для проєкту, або null. */
export function wsSummaryFor(projectId: string | null | undefined, summaries: SummaryByProject): ProjectIntegrationSummary | null {
  if (!projectId) return null;
  const s = summaries[projectId];
  return s && s.provider === 'worksection' ? s : null;
}

type DisplayTask = {
  projectId?: string | null;
  integration?: { provider?: string; state?: string } | null;
  integrationArchiveReason?: string;
};

/**
 * Зведення ЖИВОЇ дзеркальної привʼязки для WS-задачі, або null. Сервер
 * перестає синхронізувати й обмежувати задачу, коли її видалено у WS
 * (`integration.state='archived'`, `removed_at_source`) або привʼязку
 * вимкнено / акаунт відключено (`disconnected` у задачі чи у зведенні) —
 * тоді й опції відображення дзеркала до неї не застосовуються.
 */
export function liveWsSummaryFor(task: DisplayTask | null | undefined, summaries: SummaryByProject): ProjectIntegrationSummary | null {
  if (!task || task.integration?.provider !== 'worksection') return null;
  const state = task.integration?.state ?? '';
  if (task.integrationArchiveReason === 'removed_at_source' || state === 'archived' || state === 'disconnected') return null;
  const summary = wsSummaryFor(task.projectId, summaries);
  return summary && summary.state !== 'disconnected' ? summary : null;
}

/**
 * I4: спільний предикат для Задач, Головної й Календаря. Задача поза
 * дзеркалом (особиста, інший провайдер, проєкт без привʼязки) — завжди видима.
 */
export function isWsTaskVisibleIn(task: DisplayTask, surface: WsSurface, summaries: SummaryByProject): boolean {
  const summary = liveWsSummaryFor(task, summaries);
  if (!summary) return true;
  const display = normalizeDisplay(summary.display);
  if (surface === 'tasks') return display.showInTasks;
  if (surface === 'home') return display.showInHome;
  return display.showInCalendar;
}

/**
 * Вид при першому відкритті проєкту: збережений вибір людини перемагає,
 * інакше — `defaultView` дзеркала, інакше — `fallback` екрана.
 */
export function wsInitialView<V extends string>(
  summary: ProjectIntegrationSummary | null | undefined,
  saved: V | null | undefined,
  fallback: V,
  viewFor: (view: WsDefaultView) => V,
): V {
  if (saved) return saved;
  if (!summary || summary.provider !== 'worksection') return fallback;
  return viewFor(normalizeDisplay(summary.display).defaultView);
}

/**
 * I4 для «Завдань» проєкту на мобільному: НЕ збережене перевизначення виду при
 * відкритті. `kanban` → дошка, `timeline` → гілка «Таймлайн» екрана (Гант +
 * редагування дат), `list` або вид із маршруту (`?view=`) → null (вид зони).
 */
export function wsProjectViewOverride(summary: ProjectIntegrationSummary | null | undefined, routeViewGiven: boolean): 'board' | 'timeline' | null {
  const v = wsInitialView<'board' | 'timeline' | 'keep'>(summary, routeViewGiven ? 'keep' : null, 'keep',
    view => (view === 'kanban' ? 'board' : view === 'timeline' ? 'timeline' : 'keep'));
  return v === 'keep' ? null : v;
}

/**
 * Пункт «Таймлайн» у перемикачі виду «Завдань» проєкту: окремого вибору
 * таймлайна на мобільному немає (прибрано з перемикача), тож він
 * пропонується лише там, де дзеркало WS задало `defaultView=timeline`, —
 * щоб до нього можна було повернутися після «Список»/«Дошка».
 */
export function wsTimelineOffered(summary: ProjectIntegrationSummary | null | undefined): boolean {
  return !!summary && summary.provider === 'worksection' && summary.state !== 'disconnected' && normalizeDisplay(summary.display).defaultView === 'timeline';
}

/** `filter=mine` — типовий вибір «Мої» у виді задач проєкту. */
export function wsDefaultMineFilter(summary: ProjectIntegrationSummary | null | undefined): boolean {
  return !!summary && summary.provider === 'worksection' && normalizeDisplay(summary.display).filter === 'mine';
}

/**
 * Чи показувати поле на картці задачі. Для не-WS задач — завжди (ручне
 * налаштування стосується лише дзеркала).
 */
export function wsCardFieldVisible(task: DisplayTask, field: WsCardField, summaries: SummaryByProject): boolean {
  if (task.integration?.provider !== 'worksection') return field !== 'wsLink' && field !== 'externalPriority';
  const summary = liveWsSummaryFor(task, summaries);
  const fields = summary ? normalizeDisplay(summary.display).cardFields : DEFAULT_CARD_FIELDS;
  return fields.includes(field);
}

/** Мапа projectId → integration зі списку зведень (кеш `GET /projects/`). */
export function summariesByProject(list: readonly { id: string; integration?: ProjectIntegrationSummary | null }[] | null | undefined): Record<string, ProjectIntegrationSummary> {
  const out: Record<string, ProjectIntegrationSummary> = {};
  for (const row of Array.isArray(list) ? list : []) {
    if (row && row.integration && typeof row.integration === 'object') out[row.id] = row.integration;
  }
  return out;
}

/**
 * Поля картки для WS-задачі дзеркала, або undefined (звичайна картка без
 * змін) — проп `wsFields` TaskCompactCard.
 */
export function wsCardFieldsFor(task: DisplayTask, summaries: SummaryByProject): WsCardField[] | undefined {
  const summary = liveWsSummaryFor(task, summaries);
  return summary ? normalizeDisplay(summary.display).cardFields : undefined;
}

/**
 * projectId → `cardFields` дзеркала, один стабільний масив на проєкт (для
 * memo карток списку: новий масив на кожен рендер ламав би порівняння).
 */
export function wsCardFieldsByProject(summaries: SummaryByProject): Record<string, WsCardField[]> {
  const out: Record<string, WsCardField[]> = {};
  for (const [id, s] of Object.entries(summaries)) {
    if (s && s.provider === 'worksection' && s.state !== 'disconnected') out[id] = normalizeDisplay(s.display).cardFields;
  }
  return out;
}

/** Поля картки WS-задачі з готової мапи `wsCardFieldsByProject`. */
export function wsFieldsFromMap(task: DisplayTask, map: Readonly<Record<string, WsCardField[]>>): WsCardField[] | undefined {
  if (task.integration?.provider !== 'worksection' || !task.projectId) return undefined;
  const state = task.integration?.state ?? '';
  if (task.integrationArchiveReason === 'removed_at_source' || state === 'archived' || state === 'disconnected') return undefined;
  return map[task.projectId];
}
