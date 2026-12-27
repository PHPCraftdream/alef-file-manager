import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDate, formatSize, summarize } from '../src/logic/format.ts';
import { anchorScroll, revealScroll, virtualRange } from '../src/logic/list/range.ts';
import { emptySelection, moveIndex, select, typeAhead } from '../src/logic/list/selection.ts';

const rows = ['a', 'b', 'c', 'd'].map(name => ({ name, path: name }));
const picked = (selection: { selected: ReadonlySet<string> }) => [...selection.selected].sort();

test('single, toggle and range selection', () => {
  const one = select(emptySelection, rows, 1, 'single');
  assert.deepEqual(picked(select(one, rows, 3, 'range')), ['b', 'c', 'd']);
  const two = select(one, rows, 3, 'toggle');
  assert.deepEqual(picked(two), ['b', 'd']);
  assert.deepEqual(picked(select(two, rows, 2, 'range-add')), ['b', 'c', 'd']);
  assert.equal(select(one, rows, 2, 'cursor').cursor, 'c');
});

test('navigation keys stay inside the list', () => {
  assert.equal(moveIndex('ArrowDown', -1, 4, 2), 0);
  assert.equal(moveIndex('PageDown', 3, 4, 2), 3);
  assert.equal(moveIndex('PageUp', 1, 4, 2), 0);
  assert.equal(moveIndex('End', 0, 4, 2), 3);
  assert.equal(moveIndex('x', 0, 4, 2), null);
  assert.equal(moveIndex('Home', 0, 0, 2), null);
});

test('typing jumps to a name, a repeated letter cycles', () => {
  const list = [{ name: 'apple' }, { name: 'Avocado' }, { name: 'banana' }];
  assert.equal(typeAhead(list, 0, 'a'), 1);
  assert.equal(typeAhead(list, 1, 'aa'), 0);
  assert.equal(typeAhead(list, 0, 'av'), 1);
  assert.equal(typeAhead(list, 0, 'z'), null);
});

test('only the rows in view are rendered, of 100 000 too', () => {
  assert.deepEqual(virtualRange(0, 280, 28, 100_000, 2), { first: 0, end: 12 });
  assert.deepEqual(virtualRange(2_800_000, 280, 28, 100_000, 2), { first: 99_988, end: 100_000 });
  assert.equal(revealScroll(20, 0, 280, 28), 308);
  assert.equal(revealScroll(0, 100, 280, 28), 0);
});

test('an update keeps the first visible row in place', () => {
  const after = [{ path: 'new' }, ...rows];
  assert.equal(anchorScroll(rows, after, 30, 28), 58);
  assert.equal(anchorScroll(rows, after, 0, 28), 0);
});

test('sizes, dates and the selection summary', () => {
  assert.equal(formatSize(0), '0 B');
  assert.equal(formatSize(1536), '1.5 KB');
  assert.equal(formatSize(200 * 1024 ** 3), '200 GB');
  assert.equal(formatDate(undefined), '');
  assert.equal(formatDate(new Date(2026, 0, 2, 3, 4).getTime()), '2026-01-02 03:04');
  const list = [{ path: 'a', kind: 'file', size: 5 }, { path: 'd', kind: 'dir', size: 9 }];
  assert.deepEqual(summarize(list, new Set(['a', 'd'])), { count: 2, files: 1, size: 5 });
});
