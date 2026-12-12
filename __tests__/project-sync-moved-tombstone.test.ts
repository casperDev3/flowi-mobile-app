/**
 * __tests__/project-sync-moved-tombstone.test.ts — B38 (s4-api-contract §8):
 * тумбстоун `{deleted:true, data:{_movedTo:…}}` у ПОТОЦІ ПРОЄКТУ — це
 * видалення з джерела після «Перенести в…». Інший пристрій учасника джерела
 * мусить прибрати запис і його коментарі (а не тримати живу копію назавжди),
 * але не мусить чіпати копію, що вже приїхала з цілі (той самий local_id).
 */

const mockStore = new Map<string, string>();
const mockFailingKeys = new Set<string>();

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
  // Справжній saveData ковтає помилку setItem — так само і тут.
  saveData: jest.fn(async (key: string, data: unknown) => {
    if (mockFailingKeys.has(key)) return;
    mockStore.set(key, JSON.stringify(data));
  }),
  saveDataChecked: jest.fn(async (key: string, data: unknown) => {
    if (mockFailingKeys.has(key)) throw new Error(`setItem(${key}) failed`);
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

import { getProjectSyncState, syncProject } from '@/store/project-sync';

function seed(key: string, value: unknown): void {
  mockStore.set(key, JSON.stringify(value));
}

function read<T>(key: string, fallback: T): T {
  const raw = mockStore.get(key);
  return raw === undefined ? fallback : (JSON.parse(raw) as T);
}

function projectResponse(cursor: number, changes: unknown[] = []) {
  return {
    contract_version: 2, protocol_version: 2, project_id: 'p1', role: 'owner', cursor,
    changes, acknowledged: [], conflicts: [], rejected: [], next_cursor: null,
  };
}

function tombstone(collection: string, id: string, seq: number, movedTo: Record<string, unknown>) {
  return {
    collection, local_id: id, deleted: true, client_updated_at: null,
    updated_at: seq, revision: 2, change_seq: seq,
    data: { id, _movedTo: movedTo },
  };
}

beforeEach(() => {
  mockStore.clear();
  mockFailingKeys.clear();
  mockApiFetch.mockReset();
  seed('projects', [{ id: 'p1', name: 'P1', color: '#000' }, { id: 'p2', name: 'P2', color: '#111' }]);
  seed('workspace_projects', [{ id: 'p1', name: 'P1', cursor: 10 }, { id: 'p2', name: 'P2', cursor: 10 }]);
  seed('project_sync_state_v1', { p1: { cursor: 5, revisions: {}, role: 'owner', lastSyncedAt: 1 } });
});

describe('applyProjectPull — тумбстоун _movedTo у потоці проєкту', () => {
  it('другий пристрій: перенесена задача, нарада й їхні коментарі зникають з джерела', async () => {
    seed('tasks', [
      { id: 't-1', title: 'Перенесена', projectId: 'p1' },
      { id: 't-keep', title: 'Лишається', projectId: 'p1' },
    ]);
    seed('meetings', [{ id: 'm-1', title: 'Нарада', projectId: 'p1' }]);
    seed('comments', [
      { id: 'c1', projectId: 'p1', targetType: 'task', targetId: 't-1', text: 'секрет' },
      { id: 'c2', projectId: 'p1', targetType: 'task', targetId: 't-keep', text: 'ок' },
    ]);
    mockApiFetch.mockResolvedValue(projectResponse(10, [
      tombstone('tasks', 't-1', 7, { space: 'project', projectId: 'p-other' }),
      tombstone('meetings', 'm-1', 8, { space: 'personal' }),
      tombstone('comments', 'c1', 9, { space: 'project', projectId: 'p-other' }),
    ]));

    await syncProject('p1');

    expect(read<{ id: string }[]>('tasks', []).map(t => t.id)).toEqual(['t-keep']);
    expect(read<{ id: string }[]>('meetings', [])).toEqual([]);
    expect(read<{ id: string }[]>('comments', []).map(c => c.id)).toEqual(['c2']);
    expect((await getProjectSyncState()).p1.cursor).toBe(10);
  });

  it('копія, що вже прийшла з цілі (projectId = p2), тумбстоуном джерела НЕ видаляється', async () => {
    seed('tasks', [{ id: 't-1', title: 'Вже в цілі', projectId: 'p2' }]);
    seed('comments', [{ id: 'c1', projectId: 'p2', targetType: 'task', targetId: 't-1' }]);
    mockApiFetch.mockResolvedValue(projectResponse(10, [
      tombstone('tasks', 't-1', 7, { space: 'project', projectId: 'p2' }),
      tombstone('comments', 'c1', 8, { space: 'project', projectId: 'p2' }),
    ]));

    await syncProject('p1');

    expect(read<{ id: string; projectId: string }[]>('tasks', [])).toEqual([{ id: 't-1', title: 'Вже в цілі', projectId: 'p2' }]);
    expect(read<{ id: string }[]>('comments', []).map(c => c.id)).toEqual(['c1']);
  });

  it('перенос В ОСОБИСТЕ: особиста копія (без projectId) тумбстоуном джерела НЕ видаляється', async () => {
    seed('meetings', [{ id: 'm-1', title: 'Вже особиста' }]);
    mockApiFetch.mockResolvedValue(projectResponse(10, [
      tombstone('meetings', 'm-1', 7, { space: 'personal' }),
    ]));

    await syncProject('p1');

    expect(read<{ id: string }[]>('meetings', [])).toEqual([{ id: 'm-1', title: 'Вже особиста' }]);
  });
});
