/**
 * utils/comments.ts — коментарі та @згадки (WORKSPACE_PROJECTS_PLAN.md §4,
 * контракт §4.4).
 *
 * Колекція `comments` існує ЛИШЕ в потоці проєкту (PROJECT_ONLY_COLLECTIONS,
 * utils/projectStream.ts) — особистих завдань/нарад коментарі не торкаються.
 * Чисті функції тут (парсинг згадок, сортування, фільтр по цілі) винесені
 * окремо від UI (`components/shared/CommentsSection.tsx`), щоб їх можна було
 * перевірити без рендера.
 */
import { uuidV4 } from './uuid';

export type CommentTargetType = 'task' | 'meeting' | 'discussion';

export interface Comment {
  id: string;
  projectId: string;
  targetType: CommentTargetType;
  targetId: string;
  /** `user.id` як рядок — той самий формат, що й скрізь у синку (контракт §0.5). */
  authorId: string;
  /** Markdown; згадка в тексті — `@[Ім'я](user:42)` (контракт §4.4). */
  body: string;
  /** Учасники, згадані в `body` — авторитетний список для push, не похідний з тексту при показі. */
  mentions: string[];
  createdAt: string;
  updatedAt: string;
  editedAt?: string;
  /**
   * WS-дзеркало (worksection-2way §C3): пункти чекліста, що підуть у WS
   * коментарем із `todo[]`. `body` тоді може бути порожнім.
   */
  todo?: string[];
  /** Вхідний коментар з WS від незіставленої людини (`authorId` тоді null). */
  externalAuthor?: { name: string; email?: string };
}

export const COMMENT_BODY_MAX_LENGTH = 10_000;

export function newCommentId(): string {
  return `cm-${uuidV4()}`;
}

/** `@[Ім'я](user:42)` — глобальний пошук по тексту, `Ім'я` — будь-що без `)` чи `]`. */
const MENTION_PATTERN = /@\[([^\]]+)\]\(user:([^)]+)\)/g;

export function formatMention(userId: string, name: string): string {
  return `@[${name}](user:${userId})`;
}

/** Усі `user:id` зі `@[Ім'я](user:id)` у тексті, без дублікатів, у порядку появи. */
export function parseMentionIds(body: string): string[] {
  const ids: string[] = [];
  for (const match of body.matchAll(MENTION_PATTERN)) {
    const id = match[2];
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

interface RenderSegment {
  text: string;
  mentionUserId?: string;
}

/**
 * Розбиває тіло коментаря на звичайний текст і згадки — для рендера, де
 * згадку треба виділити (жирним/кольором), а не показувати як
 * `@[Ім'я](user:42)` буквально.
 */
export function renderCommentBody(body: string): RenderSegment[] {
  const segments: RenderSegment[] = [];
  let lastIndex = 0;
  for (const match of body.matchAll(MENTION_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) segments.push({ text: body.slice(lastIndex, index) });
    segments.push({ text: match[1], mentionUserId: match[2] });
    lastIndex = index + match[0].length;
  }
  if (lastIndex < body.length) segments.push({ text: body.slice(lastIndex) });
  return segments;
}

/** Коментарі однієї цілі (завдання/наради), найстаріший — першим (стрічка обговорення). */
export function commentsForTarget(
  comments: readonly Comment[],
  targetType: CommentTargetType,
  targetId: string,
): Comment[] {
  return comments
    .filter(c => c.targetType === targetType && c.targetId === targetId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function buildComment(params: {
  projectId: string;
  targetType: CommentTargetType;
  targetId: string;
  authorId: string;
  body: string;
  now: string;
}): Comment {
  const { projectId, targetType, targetId, authorId, body, now } = params;
  return {
    id: newCommentId(),
    projectId,
    targetType,
    targetId,
    authorId,
    body,
    mentions: parseMentionIds(body),
    createdAt: now,
    updatedAt: now,
  };
}

/** Чи може `userId` видалити цей коментар — контракт §4.1: автор завжди, власник проєкту — будь-чий.
 * `appendOnly` — ціль є WS-задачею (worksection-2way §14): коментарі лише додаються. */
export function canDeleteComment(comment: Comment, userId: string, isOwner: boolean, appendOnly = false): boolean {
  if (appendOnly) return false;
  return comment.authorId === userId || isOwner;
}

/** Чи може `userId` редагувати цей коментар — контракт §4.1/§4.4: лише автор. Не на WS-задачі. */
export function canEditComment(comment: Comment, userId: string, appendOnly = false): boolean {
  if (appendOnly) return false;
  return comment.authorId === userId;
}

/** Межі `todo` коментаря-чекліста (C3): до 50 пунктів по 500 символів. */
export const COMMENT_TODO_MAX_ITEMS = 50;
export const COMMENT_TODO_MAX_LENGTH = 500;

/**
 * Коментар-чекліст для WS-задачі (C3): порожній `body`, непорожній `todo`.
 * Сам чекліст задачі не змінюється — пункт зʼявиться після наступного pull.
 */
export function buildTodoComment(params: {
  projectId: string; targetId: string; authorId: string; items: string[]; now: string;
}): Comment | null {
  const todo = params.items.map(x => x.trim().slice(0, COMMENT_TODO_MAX_LENGTH)).filter(Boolean).slice(0, COMMENT_TODO_MAX_ITEMS);
  if (!todo.length) return null;
  return {
    ...buildComment({ projectId: params.projectId, targetType: 'task', targetId: params.targetId, authorId: params.authorId, body: '', now: params.now }),
    todo,
  };
}
