import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arrangeEntries } from '#src/logic/files/entries/arrangeEntries.ts';
import { compareNames } from '#src/logic/files/entries/compareNames.ts';
import { extensionOf } from '#src/logic/files/entries/extensionOf.ts';
import { nextSort } from '#src/logic/files/entries/nextSort.ts';
import { sortEntries } from '#src/logic/files/entries/sortEntries.ts';
import type { Arrangement, Entry, SortColumn } from '#src/logic/files/entries/types.ts';

/** A file named `name`, changed as `patch` says. */
function entry(name: string, patch: Partial<Entry> = {}): Entry {
  return { name, path: `/x/${name}`, kind: 'file', size: 0, hidden: false, readonly: false, ...patch };
}

/** The name of one entry. */
function nameOf({ name }: Entry): string {
  return name;
}

/** The names, to compare orders by. */
function names(entries: readonly Entry[]): string[] {
  return entries.map(nameOf);
}

/** An arrangement ordered by the column. */
function by(column: SortColumn, descending = false, patch: Partial<Arrangement> = {}): Arrangement {
  return { showHidden: false, foldersFirst: true, group: 'none', sort: { column, descending }, ...patch };
}

test('names are ordered naturally and without case', () => {
  const sorted = ['b', 'a10', 'A2', 'a1', 'ёлка', 'ель', 'жук'].toSorted(compareNames);
  assert.deepEqual(sorted, ['a1', 'A2', 'a10', 'b', 'ёлка', 'ель', 'жук']);
  assert.notEqual(compareNames('a', 'A'), 0);
  assert.notEqual(compareNames('a01', 'a1'), 0);
});

test('a leading dot is not an extension', () => {
  assert.equal(extensionOf('.profile'), '');
  assert.equal(extensionOf('a.TAR.GZ'), 'gz');
});

test('folders stay first in both directions unless that is turned off', () => {
  const list = [
    entry('b', { size: 2 }),
    entry('z', { kind: 'dir' }),
    entry('a', { size: 9 }),
    entry('c', { kind: 'dir' }),
  ];
  assert.deepEqual(names(sortEntries(list, by('name'))), ['c', 'z', 'a', 'b']);
  assert.deepEqual(names(sortEntries(list, by('size', true))), ['z', 'c', 'a', 'b']);
  assert.deepEqual(names(sortEntries(list, by('name', false, { foldersFirst: false }))), ['a', 'b', 'c', 'z']);
});

test('sorting by type and time', () => {
  const list = [entry('a.txt', { modified: 2 }), entry('b.md', { modified: 1 })];
  assert.deepEqual(names(sortEntries(list, by('type'))), ['b.md', 'a.txt']);
  assert.deepEqual(names(sortEntries(list, by('modified', true))), ['a.txt', 'b.md']);
});

test('hidden entries are left out until asked for', () => {
  const list = [entry('a'), entry('.b', { hidden: true })];
  assert.deepEqual(names(arrangeEntries(list, by('name'))), ['a']);
  assert.equal(arrangeEntries(list, by('name', false, { showHidden: true })).length, 2);
  const sort = { column: 'name', descending: false } as const;
  assert.deepEqual(nextSort(sort, 'name'), { column: 'name', descending: true });
  assert.deepEqual(nextSort(sort, 'size'), { column: 'size', descending: false });
});
