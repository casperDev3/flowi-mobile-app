/**
 * Спільна фікстура політики ефективної ролі (s4-api-contract.md §6).
 * Копія `__tests__/fixtures/effective-role-matrix.json` мусить бути
 * байт-ідентичною серверній `contracts/effective-role-matrix.json` і веб
 * `lib/__fixtures__/effective-role-matrix.json`.
 */
import matrix from './fixtures/effective-role-matrix.json';
import {
  effectiveRole,
  LINK_MAX_ROLES,
  ROLE_ORDER,
  roleRank,
  WORK_TEAM_ROLE_TO_PROJECT_ROLE,
  type EffectiveRoleInput,
  type EffectiveRoleResult,
} from '../utils/workTeamPolicy';

type Case = { id: string; note: string; input: EffectiveRoleInput; expected: EffectiveRoleResult };
const cases = matrix.cases as unknown as Case[];

describe('effective-role-matrix (§6)', () => {
  it('schemaVersion 1 і рівно 25 кейсів з унікальними id', () => {
    expect(matrix.schemaVersion).toBe(1);
    expect(cases).toHaveLength(25);
    expect(new Set(cases.map(c => c.id)).size).toBe(cases.length);
  });

  it('константи модуля збігаються з фікстурою', () => {
    expect([...ROLE_ORDER]).toEqual(matrix.roleOrder);
    expect({ ...WORK_TEAM_ROLE_TO_PROJECT_ROLE }).toEqual(matrix.teamMemberRoleToProjectRole);
    expect([...LINK_MAX_ROLES].sort()).toEqual([...matrix.linkMaxRoles].sort());
  });

  it.each(cases.map(c => [c.id, c] as const))('%s', (_id, c) => {
    expect(effectiveRole(c.input)).toEqual(c.expected);
  });

  it('видалення будь-якого одного командного гранту ніколи не підвищує роль', () => {
    for (const c of cases) {
      const before = roleRank(effectiveRole(c.input).role);
      c.input.teamGrants.forEach((_g, idx) => {
        const without = { ...c.input, teamGrants: c.input.teamGrants.filter((_x, j) => j !== idx) };
        expect({ id: c.id, idx, rank: roleRank(effectiveRole(without).role) <= before }).toEqual({ id: c.id, idx, rank: true });
      });
    }
  });

  it('перетворення direct на exclusion (DELETE учасника) не підвищує роль', () => {
    for (const c of cases) {
      if (!c.input.directRole || c.input.isProjectOwner) continue;
      const before = roleRank(effectiveRole(c.input).role);
      const excluded = { ...c.input, directRole: null, excluded: true };
      expect(roleRank(effectiveRole(excluded).role)).toBeLessThanOrEqual(before);
    }
  });

  it('команда ніколи не дає owner чи manager', () => {
    for (const c of cases) {
      if (c.input.isProjectOwner || c.input.directRole) continue;
      const r = effectiveRole(c.input).role;
      expect(r === 'owner' || r === 'manager').toBe(false);
    }
  });
});
