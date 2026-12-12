/**
 * B38 «Перенести / Копіювати в…» — сесія підтвердження (utils/recordMove.ts)
 * і локальне застосування успіху (store/record-move.ts).
 *
 * Головне: moveId генерується ОДИН раз на підтвердження й повтор після збою
 * мережі шле байт-у-байт те саме тіло (сервер хешує тіло → інакше
 * `409 move_id_reused`), а після `revision_conflict` наступне підтвердження
 * отримує новий moveId і нову baseRevision.
 */
import { ApiError, OfflineError } from '@/store/api';
import { applyRecordMoveLocally, hasPendingRecordMutations } from '@/store/record-move';
import {
  blockersFromError,
  buildPreviewRequest,
  classifyMoveError,
  createMoveSession,
  newCopyLocalId,
  normalizePreview,
  PERSONAL_SPACE,
  projectSpace,
  type MoveCommitBody,
  type MovePreview,
  type MoveResult,
} from '@/utils/recordMove';

const mockStore = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (k: string) => mockStore.get(k) ?? null),
    setItem: jest.fn(async (k: string, v: string) => { mockStore.set(k, v); }),
    removeItem: jest.fn(async (k: string) => { mockStore.delete(k); }),
    multiRemove: jest.fn(async (ks: string[]) => { ks.forEach(k => mockStore.delete(k)); }),
    getAllKeys: jest.fn(async () => [...mockStore.keys()]),
  },
}));

const preview = (rev: number): MovePreview => normalizePreview({
  sourceRevision: rev,
  destination: { space: 'project', projectId: 'p-b', name: 'Сайт' },
  allowed: true, blockers: [], warnings: [],
  audience: { gained: [], lost: [], unchangedCount: 2 },
  fieldChanges: [], carried: {},
});

const request = buildPreviewRequest({
  mode: 'move', collection: 'tasks', localId: 't-1', source: projectSpace('p-a'), destination: projectSpace('p-b'),
});

function resultFor(body: MoveCommitBody): MoveResult {
  return {
    moveId: body.moveId, replayed: false, mode: body.mode,
    source: { space: 'project', projectId: 'p-a', localId: 't-1', revision: body.baseRevision + 1, cursor: 10 },
    destination: { space: 'project', projectId: 'p-b', localId: 't-1', revision: body.baseRevision + 1, cursor: 5 },
    carried: { comments: 0, noteAttachments: 0, meetingAudio: 0, resultFiles: { repointed: 0, copied: 0 }, revisions: body.baseRevision },
  };
}

function idFactory() {
  let n = 0;
  return () => `00000000-0000-4000-8000-00000000000${++n}`;
}

describe('createMoveSession — повтор і moveId', () => {
  test('збій мережі → повтор шле РІВНО те саме тіло з тим самим moveId', async () => {
    const session = createMoveSession(request, idFactory());
    const sent: string[] = [];
    const post = jest.fn(async (body: MoveCommitBody) => {
      sent.push(JSON.stringify(body));
      if (sent.length === 1) throw new ApiError(0, 'timeout', 'Request timed out');
      return { ...resultFor(body), replayed: true };
    });

    const first = await session.commit(preview(14), post);
    expect(first).toMatchObject({ ok: false, kind: 'retry' });
    expect(session.pending).not.toBeNull();

    // Навіть якщо preview за цей час «оновився», повтор не має змінювати тіло.
    const second = await session.commit(preview(15), post);
    expect(second.ok).toBe(true);
    expect(sent).toHaveLength(2);
    expect(sent[1]).toBe(sent[0]);
    const body = JSON.parse(sent[0]) as MoveCommitBody;
    expect(body.moveId).toBe('00000000-0000-4000-8000-000000000001');
    expect(body.baseRevision).toBe(14);
    expect(body.destLocalId).toBeNull();
    expect(session.pending).toBeNull();
  });

  test('5xx і офлайн теж зберігають заморожене тіло', async () => {
    for (const error of [new ApiError(503, 'unknown', 'HTTP 503'), new OfflineError()]) {
      const session = createMoveSession(request, idFactory());
      const out = await session.commit(preview(3), async () => { throw error; });
      expect(out).toMatchObject({ ok: false, kind: 'retry' });
      expect(session.pending?.moveId).toBe('00000000-0000-4000-8000-000000000001');
    }
  });

  test('revision_conflict → тіло скинуто; наступне підтвердження — новий moveId і нова baseRevision', async () => {
    const session = createMoveSession(request, idFactory());
    const bodies: MoveCommitBody[] = [];
    const post = jest.fn(async (body: MoveCommitBody) => {
      bodies.push(body);
      if (bodies.length === 1) throw new ApiError(409, 'revision_conflict', 'stale');
      return resultFor(body);
    });
    const first = await session.commit(preview(14), post);
    expect(first).toMatchObject({ ok: false, kind: 'revision_conflict' });
    expect(session.pending).toBeNull();
    const second = await session.commit(preview(16), post);
    expect(second.ok).toBe(true);
    expect(bodies[1].moveId).not.toBe(bodies[0].moveId);
    expect(bodies[1].baseRevision).toBe(16);
  });

  test('move_blocked → блокери з fields.blockers, тіло скинуто', async () => {
    const session = createMoveSession(request, idFactory());
    const err = new ApiError(409, 'move_blocked', 'blocked', { code: 'move_blocked', fields: { blockers: ['integration_bound'] } });
    const out = await session.commit(preview(1), async () => { throw err; });
    expect(out).toMatchObject({ ok: false, kind: 'blocked', blockers: ['integration_bound'] });
    expect(session.pending).toBeNull();
  });

  test('copy: destLocalId обовʼязковий і входить у заморожене тіло', async () => {
    expect(() => buildPreviewRequest({ mode: 'copy', collection: 'notes', localId: 'n1', source: PERSONAL_SPACE, destination: projectSpace('p') })).toThrow();
    const destLocalId = newCopyLocalId('notes', () => 'u');
    expect(destLocalId).toBe('n-u');
    const req = buildPreviewRequest({ mode: 'copy', collection: 'notes', localId: 'n1', source: PERSONAL_SPACE, destination: projectSpace('p'), destLocalId });
    expect(req).toEqual({ mode: 'copy', collection: 'notes', source: { space: 'personal', localId: 'n1' }, destination: { space: 'project', projectId: 'p' }, destLocalId: 'n-u' });
    const bodies: string[] = [];
    const session = createMoveSession(req, idFactory());
    await session.commit(preview(2), async b => { bodies.push(JSON.stringify(b)); throw new ApiError(0, 'network', 'x'); });
    await session.commit(preview(2), async b => { bodies.push(JSON.stringify(b)); return resultFor(b); });
    expect(bodies[0]).toBe(bodies[1]);
    expect(JSON.parse(bodies[0]).destLocalId).toBe('n-u');
  });

  test('move: destLocalId завжди null, навіть якщо переданий', () => {
    expect(buildPreviewRequest({ mode: 'move', collection: 'meetings', localId: 'm', source: PERSONAL_SPACE, destination: projectSpace('p'), destLocalId: 'x' }).destLocalId).toBeNull();
  });
});

describe('classifyMoveError / normalizePreview', () => {
  test('класифікація', () => {
    expect(classifyMoveError(new ApiError(409, 'destination_conflict', ''))).toBe('destination_conflict');
    expect(classifyMoveError(new ApiError(409, 'move_id_reused', ''))).toBe('fatal');
    expect(classifyMoveError(new ApiError(422, 'collection_not_movable', ''))).toBe('fatal');
    expect(classifyMoveError(new ApiError(404, 'project_not_found', ''))).toBe('fatal');
    expect(classifyMoveError(new ApiError(429, 'throttled', ''))).toBe('retry');
    expect(blockersFromError(new ApiError(409, 'move_blocked', '', {}))).toEqual([]);
  });

  test('блокер вимикає підтвердження навіть при allowed: true', () => {
    expect(normalizePreview({ allowed: true, blockers: ['same_space'] }).allowed).toBe(false);
    expect(normalizePreview({}).allowed).toBe(false);
  });
});

describe('applyRecordMoveLocally', () => {
  beforeEach(() => mockStore.clear());

  test('move прибирає запис і його мутації з outbox, без тумбстоуна в outbox', async () => {
    mockStore.set('tasks', JSON.stringify([{ id: 't-1', projectId: 'p-a', title: 'A' }, { id: 't-2', title: 'B' }]));
    mockStore.set('comments', JSON.stringify([
      { id: 'c1', projectId: 'p-a', targetType: 'task', targetId: 't-1' },
      { id: 'c2', projectId: 'p-a', targetType: 'task', targetId: 't-2' },
    ]));
    mockStore.set('sync_outbox', JSON.stringify([
      { mutation_id: 'm1', collection: 'tasks', local_id: 't-1', deleted: false, queued_at: 1, stream: 'project:p-a' },
      { mutation_id: 'm2', collection: 'tasks', local_id: 't-2', deleted: false, queued_at: 1 },
    ]));
    // Непушений коментар цього запису тут бути не може: preview/підтвердження
    // блокуються (див. «hasPendingRecordMutations — непушені коментарі» нижче).
    expect(await hasPendingRecordMutations('tasks', 't-1')).toBe(true);

    const refresh = await applyRecordMoveLocally('tasks', {
      mode: 'move',
      source: { space: 'project', projectId: 'p-a', localId: 't-1', revision: 15, cursor: 1 },
      destination: { space: 'personal', localId: 't-1', revision: 15, cursor: 2 },
    });

    expect(JSON.parse(mockStore.get('tasks')!).map((t: { id: string }) => t.id)).toEqual(['t-2']);
    expect(JSON.parse(mockStore.get('comments')!).map((c: { id: string }) => c.id)).toEqual(['c2']);
    const outbox = JSON.parse(mockStore.get('sync_outbox')!) as { local_id: string; deleted: boolean }[];
    expect(outbox.map(o => o.local_id)).toEqual(['t-2']);
    expect(outbox.some(o => o.deleted)).toBe(false);
    expect(await hasPendingRecordMutations('tasks', 't-1')).toBe(false);
    expect(refresh).toEqual({ projectIds: ['p-a'], personal: true });
  });

  test('повтор після загубленої відповіді: рядок, що вже прийшов pull-ом цілі, НЕ видаляється', async () => {
    mockStore.set('tasks', JSON.stringify([{ id: 't-1', projectId: 'p-b', title: 'A (вже в цілі)' }]));
    mockStore.set('meetings', JSON.stringify([{ id: 'm-1', title: 'M' }]));
    await applyRecordMoveLocally('tasks', {
      mode: 'move',
      source: { space: 'project', projectId: 'p-a', localId: 't-1', revision: 15, cursor: 1 },
      destination: { space: 'project', projectId: 'p-b', localId: 't-1', revision: 15, cursor: 2 },
    });
    expect(JSON.parse(mockStore.get('tasks')!).map((t: { id: string }) => t.id)).toEqual(['t-1']);
    // Особисте → проєкт: рядок з projectId цілі вже цільовий.
    mockStore.set('meetings', JSON.stringify([{ id: 'm-1', title: 'M', projectId: 'p-b' }]));
    await applyRecordMoveLocally('meetings', {
      mode: 'move',
      source: { space: 'personal', localId: 'm-1', revision: 2, cursor: 1 },
      destination: { space: 'project', projectId: 'p-b', localId: 'm-1', revision: 3, cursor: 2 },
    });
    expect(JSON.parse(mockStore.get('meetings')!).map((m: { id: string }) => m.id)).toEqual(['m-1']);
  });

  test('copy нічого локально не прибирає й оновлює лише ціль', async () => {
    mockStore.set('notes', JSON.stringify([{ id: 'n1', title: 'A' }]));
    const refresh = await applyRecordMoveLocally('notes', {
      mode: 'copy',
      source: { space: 'personal', localId: 'n1', revision: 3, cursor: 1 },
      destination: { space: 'project', projectId: 'p-b', localId: 'n-new', revision: 1, cursor: 2 },
    });
    expect(JSON.parse(mockStore.get('notes')!).map((n: { id: string }) => n.id)).toEqual(['n1']);
    expect(refresh).toEqual({ projectIds: ['p-b'], personal: false });
  });
});

describe('hasPendingRecordMutations — непушені коментарі запису', () => {
  beforeEach(() => mockStore.clear());
  const src = projectSpace('p-a');

  test('непушений коментар задачі блокує перенос (інакше він зник би після move)', async () => {
    mockStore.set('comments', JSON.stringify([
      { id: 'c1', projectId: 'p-a', targetType: 'task', targetId: 't-1' },
      { id: 'c2', projectId: 'p-a', targetType: 'task', targetId: 't-2' },
    ]));
    mockStore.set('sync_outbox', JSON.stringify([
      { mutation_id: 'm3', collection: 'comments', local_id: 'c1', deleted: false, queued_at: 1, stream: 'project:p-a' },
    ]));
    expect(await hasPendingRecordMutations('tasks', 't-1', src)).toBe(true);
    expect(await hasPendingRecordMutations('meetings', 't-1', src)).toBe(true);
    // Коментар іншої задачі — не заважає.
    expect(await hasPendingRecordMutations('tasks', 't-2', src)).toBe(false);
    expect(await hasPendingRecordMutations('tasks', 't-3', src)).toBe(false);
  });

  test('непушене видалення коментаря (рядка вже немає) у потоці джерела — найсуворіше: блокує; в іншому потоці — ні', async () => {
    mockStore.set('comments', JSON.stringify([]));
    mockStore.set('sync_outbox', JSON.stringify([
      { mutation_id: 'm4', collection: 'comments', local_id: 'gone', deleted: true, queued_at: 1, stream: 'project:p-a' },
    ]));
    expect(await hasPendingRecordMutations('tasks', 't-1', src)).toBe(true);
    expect(await hasPendingRecordMutations('tasks', 't-1', projectSpace('p-z'))).toBe(false);
    expect(await hasPendingRecordMutations('tasks', 't-1', PERSONAL_SPACE)).toBe(false);
  });

  test('нотатки коментарів не мають — рядки comments їх не блокують', async () => {
    mockStore.set('comments', JSON.stringify([{ id: 'c1', projectId: 'p-a', targetId: 'n1' }]));
    mockStore.set('sync_outbox', JSON.stringify([
      { mutation_id: 'm5', collection: 'comments', local_id: 'c1', deleted: false, queued_at: 1, stream: 'project:p-a' },
    ]));
    expect(await hasPendingRecordMutations('notes', 'n1', src)).toBe(false);
  });
});
