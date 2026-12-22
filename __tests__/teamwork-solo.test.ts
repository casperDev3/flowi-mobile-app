/**
 * Соло-проєкт (contracts/task-contract.md): виконавець за замовчуванням і
 * «Взяти собі». Дзеркало веб lib/teamwork.test.mjs (ті самі випадки).
 */
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { offersTake, soloAssignee } from '../utils/teamwork';
import { hasTeamContext } from '../components/projects/TeamTaskPanel';

const m = (id: number, role: string) => ({ user: { id }, role });

it('solo assignee: I am the only non-viewer member', () => {
  expect(soloAssignee({ members: [m(1, 'owner')], role: 'owner' }, '1')).toBe('1');
  expect(soloAssignee({ members: [m(1, 'owner'), m(2, 'viewer')], role: 'owner' }, 1)).toBe('1');
  expect(soloAssignee({ members: [m(1, 'owner'), m(2, 'member')], role: 'owner' }, '1')).toBeUndefined();
  expect(soloAssignee({ members: [m(2, 'owner'), m(1, 'viewer')], role: 'viewer' }, '1')).toBeUndefined();
});

it('solo assignee: summary fallback, unknown means not solo, WS-bound skipped', () => {
  expect(soloAssignee({ members: [], memberCount: 1, role: 'owner' }, '1')).toBe('1');
  expect(soloAssignee({ members: [], memberCount: 2, role: 'owner' }, '1')).toBeUndefined();
  expect(soloAssignee({}, '1')).toBeUndefined();
  expect(soloAssignee({ memberCount: 1, role: 'owner' }, '')).toBeUndefined();
  expect(soloAssignee({ members: [m(1, 'owner')], role: 'owner', toWorksection: true }, '1')).toBeUndefined();
});

it('take is offered for unassigned executable project tasks to non-viewers', () => {
  const t = { projectId: 'p', assigneeId: null };
  expect(offersTake(t, 'owner')).toBe(true);
  expect(offersTake(t, 'viewer')).toBe(false);
  expect(offersTake(t, undefined)).toBe(false);
  expect(offersTake({ ...t, assigneeId: '1' }, 'owner')).toBe(false);
  expect(offersTake({ ...t, backlogKind: 'idea' }, 'owner')).toBe(false);
  expect(offersTake({ assigneeId: null }, 'owner')).toBe(false);
});

it('solo project shows the team tab only while there is something to take', () => {
  expect(hasTeamContext({ projectId: 'p', assigneeId: undefined }, 1, 'owner')).toBe(true);
  expect(hasTeamContext({ projectId: 'p', assigneeId: '1' }, 1, 'owner')).toBe(false);
  expect(hasTeamContext({ projectId: 'p', assigneeId: undefined }, 1, 'viewer')).toBe(false);
  expect(hasTeamContext({ projectId: 'p', assigneeId: undefined, backlogKind: 'idea' }, 1, 'owner')).toBe(false);
  expect(hasTeamContext({ projectId: 'p', assigneeId: '1' }, 2, 'owner')).toBe(true);
});
