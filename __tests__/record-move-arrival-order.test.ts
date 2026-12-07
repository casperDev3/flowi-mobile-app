/**
 * __tests__/record-move-arrival-order.test.ts — B38 (s4-api-contract §8),
 * верифікація на справжніх шляхах pull: особистий (`syncNow` →
 * `applyPullResponse`) і проєктний (`syncProject` → `applyProjectPull`).
 *
 * Кейс 1: легасі-тумбстоун міграції (`_movedTo: {projectId}` на ОСОБИСТОМУ
 *   потоці, ProjectMigrateView §3.6) не стирає локальний запис.
 * Кейс 2: учасник обох просторів / другий пристрій того, хто переносив, —
 *   запис лишається (той самий local_id) за будь-якого порядку надходження
 *   «ціль» і «тумбстоун джерела».
 *
 * Форми рядків — як їх пише сервер: core/record_move.py `_tombstone_data`
 * (`{id, _movedTo: {space, projectId?}}`), `_transform` (ціль «особисте» —
 * без projectId, ціль-проєкт — projectId цілі).
 */

const mockStore = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
  removeItem: jest.fn(async () => {}),
}));

jest.mock('@/store/storage', () => ({
  loadData: jest.fn(async (key: string, fallback: unknown) => {
    const raw = mockStore.get(key);
    return raw === undefined ? fallback : JSON.parse(raw);
  }),
  saveData: jest.fn(async (key: string, data: unknown) => {
    mockStore.set(key, JSON.stringify(data));
  }),
  saveDataChecked: jest.fn(async (key: string, data: unknown) => {
    mockStore.set(key, JSON.stringify(data));
  }),
  notifyStorageChanged: jest.fn(),
  subscribeToStorage: jest.fn(() => () => {}),
}));

jest.mock('@/store/app-mode', () => ({
  isOnlineMode: () => true,
  subscribeOnlineMode: () => () => {},
}));

const mockApiFetch = jest.fn();

jest.mock('@/store/api', () => ({
  ...jest.requireActual('@/store/api'),
  apiFetch: (...args: unknown[]) => mockApiFetch(...args),
}));

import { SYNC_ARRAY_KEYS, SYNC_SERVER_OWNED_KEYS, SYNC_SINGLETON_KEYS } from '@/store/sync-contract';
import { setIsAuthed, syncNow } from '@/store/sync-engine';
import { syncProject } from '@/store/project-sync';

type Row = { collection: string; local_id: string; deleted: boolean; data: Record<string, unknown>; revision: number };

/** Серверні дельти, які віддасть НАСТУПНИЙ обмін кожного потоку. */
const pending: Record<string, Row[]> = {};
let seq = 100;

function serve(path: string) {
  const stream = path === '/sync/user/v2/' ? 'personal' : /^\/projects\/([^/]+)\/sync\/$/.exec(path)?.[1];
  if (!stream) throw new Error(`unexpected ${path}`);
  const rows = (pending[stream] ?? []).map(r => ({ ...r, client_updated_at: null, updated_at: ++seq, change_seq: seq }));
  pending[stream] = [];
  const cursor = ++seq;
  if (stream === 'personal') {
    return { contract_version: 2, protocol_version: 2, cursor, changes: rows, acknowledged: [], conflicts: [], rejected: [], next_cursor: null };
  }
  return {
    contract_version: 2, protocol_version: 2, project_id: stream, role: 'owner', cursor,
    changes: rows, acknowledged: [], conflicts: [], rejected: [], next_cursor: null,
  };
}

function seed(key: string, value: unknown): void {
  mockStore.set(key, JSON.stringify(value));
}

function read<T>(key: string, fallback: T): T {
  const raw = mockStore.get(key);
  return raw === undefined ? fallback : (JSON.parse(raw) as T);
}

const tomb = (collection: string, id: string, movedTo: Record<string, unknown>): Row =>
  ({ collection, local_id: id, deleted: true, revision: 4, data: { id, _movedTo: movedTo } });
const live = (collection: string, id: string, data: Record<string, unknown>): Row =>
  ({ collection, local_id: id, deleted: false, revision: 5, data: { id, ...data } });

async function pullStream(stream: string): Promise<void> {
  if (stream === 'personal') await syncNow();
  else await syncProject(stream);
}

beforeEach(() => {
  mockStore.clear();
  mockApiFetch.mockReset();
  mockApiFetch.mockImplementation(async (path: string) => serve(path));
  for (const key of Object.keys(pending)) delete pending[key];
  setIsAuthed(true);
  seed('server_change_cursor_v2', 5);
  seed('sync_known_collections_v2', [...SYNC_ARRAY_KEYS, ...SYNC_SINGLETON_KEYS, ...SYNC_SERVER_OWNED_KEYS]);
  seed('data_owner', { workspaceId: 'w-test', userId: 'u-test' });
  seed('projects', [{ id: 'p1', name: 'P1', color: '#000' }, { id: 'p2', name: 'P2', color: '#111' }]);
  seed('workspace_projects', [{ id: 'p1', name: 'P1', cursor: 10 }, { id: 'p2', name: 'P2', cursor: 10 }]);
  seed('project_sync_state_v1', {
    p1: { cursor: 5, revisions: {}, role: 'owner', lastSyncedAt: 1 },
    p2: { cursor: 5, revisions: {}, role: 'owner', lastSyncedAt: 1 },
  });
});

describe('кейс 1: легасі-тумбстоун міграції на особистому потоці', () => {
  it('повні дані + _movedTo {projectId} — запис не видаляється при наступному pull', async () => {
    seed('tasks', [{ id: 't-old', title: 'Мігрована', projectId: 'p9' }]);
    pending.personal = [{
      collection: 'tasks', local_id: 't-old', deleted: true, revision: 2,
      data: { id: 't-old', title: 'Мігрована', projectId: 'p9', _movedTo: { projectId: 'p9' } },
    }];

    await pullStream('personal');

    expect(mockApiFetch).toHaveBeenCalledWith('/sync/user/v2/', expect.anything());
    expect(read<{ id: string }[]>('tasks', [])).toEqual([{ id: 't-old', title: 'Мігрована', projectId: 'p9' }]);
  });

  it('B38 особисте → проєкт (лише {id, _movedTo:{space,projectId}}) теж пропускається на особистому потоці', async () => {
    seed('notes', [{ id: 'n-1', title: 'Нотатка' }]);
    pending.personal = [tomb('notes', 'n-1', { space: 'project', projectId: 'p1' })];

    await pullStream('personal');

    expect(read<{ id: string }[]>('notes', [])).toEqual([{ id: 'n-1', title: 'Нотатка' }]);
  });
});

type Scenario = {
  name: string;
  collection: string;
  local: Record<string, unknown>;
  src: string;
  dst: string;
  srcRow: Row;
  dstRow: Row;
  expected: Record<string, unknown>;
};

const scenarios: Scenario[] = [
  {
    name: 'p1 → p2 (учасник обох)', collection: 'tasks', src: 'p1', dst: 'p2',
    local: { id: 't-1', title: 'Задача', projectId: 'p1' },
    srcRow: tomb('tasks', 't-1', { space: 'project', projectId: 'p2' }),
    dstRow: live('tasks', 't-1', { title: 'Задача', projectId: 'p2' }),
    expected: { id: 't-1', title: 'Задача', projectId: 'p2' },
  },
  {
    name: 'p1 → особисте (другий пристрій)', collection: 'meetings', src: 'p1', dst: 'personal',
    local: { id: 'm-1', title: 'Нарада', projectId: 'p1' },
    srcRow: tomb('meetings', 'm-1', { space: 'personal' }),
    dstRow: live('meetings', 'm-1', { title: 'Нарада' }),
    expected: { id: 'm-1', title: 'Нарада' },
  },
  {
    name: 'особисте → p1 (другий пристрій)', collection: 'notes', src: 'personal', dst: 'p1',
    local: { id: 'n-1', title: 'Нотатка' },
    srcRow: tomb('notes', 'n-1', { space: 'project', projectId: 'p1' }),
    dstRow: live('notes', 'n-1', { title: 'Нотатка', projectId: 'p1' }),
    expected: { id: 'n-1', title: 'Нотатка', projectId: 'p1' },
  },
];

describe('кейс 2: порядок надходження ціль/тумбстоун', () => {
  for (const s of scenarios) {
    for (const order of ['ціль першою', 'тумбстоун першим'] as const) {
      it(`${s.name}: ${order}`, async () => {
        seed(s.collection, [s.local]);
        pending[s.src] = [s.srcRow];
        pending[s.dst] = [s.dstRow];
        const streams = order === 'ціль першою' ? [s.dst, s.src] : [s.src, s.dst];

        for (const stream of streams) await pullStream(stream);

        expect(read<Record<string, unknown>[]>(s.collection, [])).toEqual([s.expected]);
        // Обидва потоки справді віддали свої рядки.
        expect(pending[s.src]).toEqual([]);
        expect(pending[s.dst]).toEqual([]);
      });
    }
  }
});
