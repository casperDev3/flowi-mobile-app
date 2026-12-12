/**
 * B38: кожне поле, яке сервер повертає у `fieldChanges` preview, має
 * людський підпис в обох мовах — інакше користувач бачить «kanbanColumnId:
 * зміниться (…)». Перелік полів — фікстура, що дзеркалить s4-server
 * core/record_move.py `_transform`.
 */
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import fs from 'fs';
import path from 'path';

import fixture from './fixtures/record-move-field-changes.json';
import { allTranslations } from '@/store/translations';
import { FIELD_LABEL_KEYS, fieldChangeText } from '@/components/shared/RecordMoveSheet';

describe('RecordMoveSheet — підписи fieldChanges', () => {
  test('мапа покриває рівно перелік полів сервера', () => {
    expect(Object.keys(FIELD_LABEL_KEYS).sort()).toEqual([...fixture.fields].sort());
  });

  test.each(Object.entries(allTranslations))('%s: жодне поле не показується сирим ідентифікатором', (_lang, tr) => {
    for (const field of fixture.fields) {
      const label = tr[FIELD_LABEL_KEYS[field]] as string;
      expect(typeof label).toBe('string');
      expect(label.trim().length).toBeGreaterThan(0);
      const text = fieldChangeText({ field, to: null, reason: 'other_space' }, tr);
      expect(text).not.toContain(field);
      expect(text.startsWith(label)).toBe(true);
    }
  });
});

/**
 * Звірка фікстури з сервером, якщо репозиторій сервера лежить поруч
 * (`flowi-server-app/` біля `flowi-mobile-app/` або `s4-server/` біля
 * `s4-mobile/` у робочих деревах). Немає — фікстура лишається вручну
 * підтримуваним дзеркалом.
 */
test('фікстура збігається з полями, які сервер емітить у fieldChanges', () => {
  const candidates = ['flowi-server-app', 's4-server'].map(dir => path.join(__dirname, '..', '..', dir, 'core', 'record_move.py'));
  const file = candidates.find(f => fs.existsSync(f));
  if (!file) return; // репозиторії можуть лежати окремо
  const src = fs.readFileSync(file, 'utf8');
  if (!src.includes('def _transform')) return; // сервер без B38
  const tuple = (name: string) => {
    const m = src.match(new RegExp(`^${name} = \\(([^)]*)\\)`, 'm'));
    return m ? [...m[1].matchAll(/'([A-Za-z]+)'/g)].map(x => x[1]) : [];
  };
  const transform = src.slice(src.indexOf('def _transform'), src.indexOf('\ndef ', src.indexOf('def _transform') + 1));
  const literals = [...transform.matchAll(/change\('([A-Za-z]+)'/g)].map(x => x[1]);
  const server = new Set([...tuple('PERSON_FIELDS'), ...tuple('SPACE_SCOPED_FIELDS'), ...literals]);
  if (/change\(CLIENT_FIELD/.test(transform)) server.add('clientId');
  expect(tuple('PERSON_FIELDS').length).toBeGreaterThan(0);
  expect([...server].sort()).toEqual([...fixture.fields].sort());
});
