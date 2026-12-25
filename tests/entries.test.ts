import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareNames, extensionOf, nextSort, sortEntries, visibleEntries, type Entry } from '../src/logic/entries.ts';

const entry = (name: string, patch: Partial<Entry> = {}): Entry =>
  ({ name, path: `/x/${name}`, kind: 'file', size: 0, hidden: false, readonly: false, ...patch });
const names = (entries: Entry[]) => entries.map(item => item.name);

test('names are ordered naturally and without case', () => {
  const sorted = ['b', 'a10', 'A2', 'a1', 'ёлка', 'ель', 'жук'].sort(compareNames);
  assert.deepEqual(sorted, ['a1', 'A2', 'a10', 'b', 'ёлка', 'ель', 'жук']);
  assert.notEqual(compareNames('a', 'A'), 0);
  assert.notEqual(compareNames('a01', 'a1'), 0);
});

test('a leading dot is not an extension', () => {
  assert.equal(extensionOf('.profile'), '');
  assert.equal(extensionOf('a.TAR.GZ'), 'gz');
});

test('folders stay first in both directions', () => {
  const list = [entry('b', { size: 2 }), entry('z', { kind: 'dir' }), entry('a', { size: 9 }), entry('c', { kind: 'dir' })];
  assert.deepEqual(names(sortEntries(list, { column: 'name', descending: false })), ['c', 'z', 'a', 'b']);
  assert.deepEqual(names(sortEntries(list, { column: 'size', descending: true })), ['z', 'c', 'a', 'b']);
});

test('sorting by type and time', () => {
  const list = [entry('a.txt', { modified: 2 }), entry('b.md', { modified: 1 })];
  assert.deepEqual(names(sortEntries(list, { column: 'type', descending: false })), ['b.md', 'a.txt']);
  assert.deepEqual(names(sortEntries(list, { column: 'modified', descending: true })), ['a.txt', 'b.md']);
});

test('hidden entries are left out until asked for', () => {
  const list = [entry('a'), entry('.b', { hidden: true })];
  const sort = { column: 'name', descending: false } as const;
  assert.deepEqual(names(visibleEntries(list, false, sort)), ['a']);
  assert.equal(visibleEntries(list, true, sort).length, 2);
  assert.deepEqual(nextSort(sort, 'name'), { column: 'name', descending: true });
  assert.deepEqual(nextSort(sort, 'size'), { column: 'size', descending: false });
});
