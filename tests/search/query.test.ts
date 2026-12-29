import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseDay } from '#src/search/parseDay.ts';
import { queryOf } from '#src/search/queryOf.ts';
import type { Form } from '#src/search/types.ts';

const field = { text: '', kind: 'text', matchCase: false } as const;
const days = { from: '', to: '' };
const form: Form = { root: '/a', name: field, content: field, modified: days, created: days, accessed: days };

test('a day is read in both spellings, from its first or to its last millisecond', () => {
  const first = new Date(2026, 2, 9).getTime();
  assert.equal(parseDay('2026-03-09', false), first);
  assert.equal(parseDay(' 9.03.2026 ', true), new Date(2026, 2, 10).getTime() - 1);
  assert.equal(parseDay('', false), undefined);
  assert.equal(parseDay('2026-02-30', false), null);
  assert.equal(parseDay('yesterday', false), null);
});

test('only what is typed narrows the search, and a bad day is named', () => {
  assert.deepEqual(queryOf(form, false), { options: { name: undefined, content: undefined, hidden: false } });
  const typed = queryOf({
    ...form, name: { text: '*.ts', kind: 'mask', matchCase: true }, created: { from: '2026-01-01', to: '' },
  }, true);
  assert.ok('options' in typed);
  assert.deepEqual(typed.options.name, { text: '*.ts', kind: 'mask', caseSensitive: true });
  assert.deepEqual(typed.options.created, { from: new Date(2026, 0, 1).getTime(), to: undefined });
  assert.deepEqual(queryOf({ ...form, accessed: { from: '', to: 'x' } }, true), { bad: 'accessed' });
});
