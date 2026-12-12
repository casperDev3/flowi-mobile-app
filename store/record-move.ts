/**
 * store/record-move.ts — мережа й локальне сховище для «Перенести / Копіювати
 * в…» (B38, s4-api-contract.md §8, s4-b38-move.md §10). Чиста логіка сесії
 * (moveId, повтори) — у `utils/recordMove.ts`.
 *
 * Правила локального сховища:
 *   - ДО preview: у outbox не має лишатись жодної мутації цього запису. Інакше
 *     сервер перенесе стару версію, а наш upsert потім ляже на тумбстоун
 *     `_movedTo` у джерелі (§9 «сирітський тумбстоун» навпаки). Викликач
 *     спершу проштовхує потік (`hasPendingRecordMutations` → sync → знову).
 *   - ПІСЛЯ успішного move: запис прибирається з локального масиву ПОВЗ
 *     saveSynced (інакше `enqueueChanges` поставив би легасі-пару
 *     delete+upsert), рядки outbox цього `collection:local_id` — теж; далі
 *     pull цілі приносить запис з новим простором (той самий `local_id`).
 *     Copy локально нічого не прибирає — копія приїде pull-ом цілі.
 */
import { apiFetch } from './api';
import { loadData, saveData } from './storage';
import { withStorageLock } from './storage-lock';
import { loadOutbox, removeFromOutbox, resolveOutboxStreamForRecord } from './synced-storage';
import { streamProjectId } from '@/utils/projectStream';
import {
  normalizePreview,
  PERSONAL_SPACE,
  projectSpace,
  type MovableCollection,
  type MoveCommitBody,
  type MovePreview,
  type MovePreviewRequest,
  type MoveResult,
  type MoveSpace,
} from '@/utils/recordMove';

export async function previewRecordMove(request: MovePreviewRequest): Promise<MovePreview> {
  const raw = await apiFetch<unknown>('/records/move/preview/', { method: 'POST', body: request });
  return normalizePreview(raw);
}

export async function commitRecordMove(body: MoveCommitBody): Promise<MoveResult> {
  return apiFetch<MoveResult>('/records/move/', { method: 'POST', body });
}

/**
 * Простір, у якому запис живе з погляду синку: той самий резолвер, що
 * маршрутизує outbox (`projectId`, якого немає серед моїх проєктів → особистий).
 */
export async function resolveRecordSpace(
  collection: MovableCollection,
  localId: string,
  record: Record<string, unknown> | undefined,
): Promise<MoveSpace> {
  const stream = await resolveOutboxStreamForRecord(collection, localId, record);
  const projectId = streamProjectId(stream);
  if (projectId) return projectSpace(projectId);
  return PERSONAL_SPACE;
}

/**
 * Чи є в outbox непроштовхнуті мутації цього запису (будь-якого потоку) —
 * зокрема його КОМЕНТАРІВ (паритет із веб `touchesRecord`). Неприйнятий
 * сервером коментар не потрапить до тих, що сервер переносить разом із
 * записом, а `applyRecordMoveLocally` після успіху прибирає коментарі джерела
 * разом із їхніми рядками outbox — тобто він зник би мовчки.
 *
 * Рядок outbox `comments` потоку проєкту-джерела, чийого коментаря вже немає
 * в сховищі (непушене видалення), не можна віднести до конкретного запису —
 * рахуємо його незавершеним (найсуворіше тлумачення): викликач спершу
 * проштовхує саме цей потік. Такі рядки ІНШИХ потоків не рахуються — їх
 * проштовхування джерела не прибере, і перенос блокувався б без причини.
 */
export async function hasPendingRecordMutations(
  collection: string,
  localId: string,
  source?: MoveSpace | null,
): Promise<boolean> {
  const outbox = await loadOutbox();
  if (outbox.some(item => item.collection === collection && item.local_id === localId)) return true;
  if (collection === 'notes' || collection === 'comments') return false;
  const commentRows = outbox.filter(item => item.collection === 'comments');
  if (!commentRows.length) return false;
  const stored = await loadData<unknown>('comments', []);
  const comments = Array.isArray(stored) ? (stored as { id?: unknown; targetId?: unknown }[]) : [];
  const targetById = new Map(comments.map(row => [String(row?.id), row?.targetId]));
  return commentRows.some(item => {
    if (!targetById.has(item.local_id)) {
      return source?.space === 'project' && streamProjectId(item.stream) === source.projectId;
    }
    return targetById.get(item.local_id) === localId;
  });
}

/**
 * Застосувати успішний перенос локально. Для move — прибрати запис джерела
 * (і його проєктні коментарі для задач/нарад) з масиву сховища та outbox.
 * Повертає id проєктів, чиї потоки варто перечитати, і чи треба особистий.
 */
export async function applyRecordMoveLocally(
  collection: MovableCollection,
  result: Pick<MoveResult, 'mode' | 'source' | 'destination'>,
): Promise<{ projectIds: string[]; personal: boolean }> {
  const localId = result.source.localId;
  if (result.mode === 'move') {
    await withStorageLock(collection, async () => {
      const rows = await loadData<unknown>(collection, []);
      if (!Array.isArray(rows)) return; // не масив — не чіпаємо (не перезаписувати чужі дані)
      // Прибираємо лише рядок, що ДОСІ належить джерелу. Якщо pull цілі вже
      // встиг принести той самий local_id (перша спроба закомітилась, а
      // відповідь загубилась; повтор дав `replayed: true`), рядок уже
      // цільовий — курсор цілі його вже пройшов, і видалити його означало б
      // втратити запис на пристрої до повного ресинку.
      const src = result.source;
      const dst = result.destination;
      const belongsToSource = (row: { projectId?: unknown }) => src.space === 'project'
        ? row?.projectId === src.projectId
        : !(dst.space === 'project' && row?.projectId === dst.projectId);
      const next = (rows as { id?: unknown; projectId?: unknown }[]).filter(row => !(row?.id === localId && belongsToSource(row)));
      if (next.length !== rows.length) await saveData(collection, next);
    });
    await removeFromOutbox(new Set([`${collection}:${localId}`]));
    // Коментарі джерела сервер переніс разом із записом (§6). Тумбстоуни
    // `_movedTo` потоку проєкту pull теж застосовує (`applyMovedTombstones`),
    // але прибираємо одразу, не чекаючи pull джерела. Ціль принесе їх знову з
    // новим projectId. Непушених коментарів тут бути не може — preview і
    // підтвердження блокуються `hasPendingRecordMutations`.
    if (result.source.space === 'project' && collection !== 'notes') {
      const sourceProjectId = result.source.projectId;
      const removed: string[] = [];
      await withStorageLock('comments', async () => {
        const rows = await loadData<unknown>('comments', []);
        if (!Array.isArray(rows)) return;
        const next = (rows as { id?: string; projectId?: string; targetId?: string }[]).filter(row => {
          const drop = row?.projectId === sourceProjectId && row?.targetId === localId;
          if (drop && typeof row.id === 'string') removed.push(row.id);
          return !drop;
        });
        if (next.length !== rows.length) await saveData('comments', next);
      });
      if (removed.length) await removeFromOutbox(new Set(removed.map(id => `comments:${id}`)));
    }
  }
  const projectIds = new Set<string>();
  let personal = false;
  for (const side of result.mode === 'move' ? [result.source, result.destination] : [result.destination]) {
    if (side.space === 'project') projectIds.add(side.projectId);
    else personal = true;
  }
  return { projectIds: [...projectIds], personal };
}
