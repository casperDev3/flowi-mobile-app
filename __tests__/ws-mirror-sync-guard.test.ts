/**
 * worksection-2way §B3.2 — останній рубіж перед `/projects/{id}/sync/`:
 * екрани поза картками дзеркала пишуть WS-задачу звичайними правилами
 * (напр. «готово» закриває чекліст). Мутація має нести read-only поля з
 * останньої серверної версії (`recovery_base`), інакше сервер відхилить
 * весь запис (`external_fields_read_only`). Записувані поля — як є.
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

function taskChange(id: string, seq: number) {
  return {
    collection: 'tasks', local_id: id, deleted: false, client_updated_at: null,
    updated_at: seq, revision: 1, change_seq: seq,
    data: { id, title: id, projectId: 'p1' },
  };
}

function syncBodies(): { cursor: number }[] {
  return mockApiFetch.mock.calls
    .filter(([path]) => path === '/projects/p1/sync/')
    .map(([, opts]) => (opts as { body: { cursor: number } }).body);
}

beforeEach(() => {
  mockStore.clear();
  mockFailingKeys.clear();
  mockApiFetch.mockReset();
  seed('projects', [{ id: 'p1', name: 'P1', color: '#000' }]);
  seed('workspace_projects', [{ id: 'p1', name: 'P1', cursor: 10 }]);
});


const wsIntegration = { provider: 'worksection', linkId: 'l1', state: 'synced', url: 'https://acme.worksection.com/project/1/2/' };
const serverRow = { id: 'w1', projectId: 'p1', title: 'A', status: 'active', description: 'd', integration: wsIntegration, subtasks: [{ id: 's', title: 'x', done: false }] };
const summary = (state: string) => ({ provider: 'worksection', connectionId: 'c1', sourceId: 's1', label: 'Acme', state, wsEditors: ['17'] });

function sentTask(): Record<string, unknown> {
  const call = mockApiFetch.mock.calls.find(([path]) => path === '/projects/p1/sync/');
  const body = (call![1] as { body: { mutations: { local_id: string; data: Record<string, unknown> }[] } }).body;
  return body.mutations.find(m => m.local_id === 'w1')!.data;
}

function seedLocalEdit(): void {
  seed('project_sync_state_v1', { p1: { cursor: 5, revisions: { 'tasks:w1': 2 }, role: 'owner', lastSyncedAt: 1 } });
  seed('recovery_base:p1:tasks', { w1: serverRow });
  // «Готово» з екрана поза карткою дзеркала: статус + закритий чекліст.
  seed('tasks', [{ ...serverRow, title: 'B', status: 'done', subtasks: [{ id: 's', title: 'x', done: true }] }]);
  seed('sync_outbox', [{ mutation_id: 'm1', collection: 'tasks', local_id: 'w1', stream: 'project:p1', deleted: false, queued_at: 1 }]);
  mockApiFetch.mockResolvedValue(projectResponse(6));
}

it('live mirror binding: read-only checklist goes out as the server had it, writable edits stay', async () => {
  seed('workspace_projects', [{ id: 'p1', name: 'P1', cursor: 10, integration: summary('active') }]);
  seedLocalEdit();
  await syncProject('p1');
  const data = sentTask();
  expect(data.status).toBe('done');
  expect(data.title).toBe('B');
  expect(data.subtasks).toEqual(serverRow.subtasks);
});

it('disabled binding (summary disconnected) — payload untouched', async () => {
  seed('workspace_projects', [{ id: 'p1', name: 'P1', cursor: 10, integration: summary('disconnected') }]);
  seedLocalEdit();
  await syncProject('p1');
  expect((sentTask().subtasks as { done: boolean }[])[0].done).toBe(true);
});
