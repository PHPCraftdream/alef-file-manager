import assert from 'node:assert/strict';
import { test } from 'node:test';
import { groupEntries } from '#src/logic/files/groups/groupEntries.ts';
import { periodName } from '#src/logic/files/groups/periodName.ts';
import { periodStart } from '#src/logic/files/groups/periodStart.ts';
import { segmentsOf } from '#src/logic/files/groups/segmentsOf.ts';
import { Layout } from '#src/logic/view/layout/Layout.ts';
import { Listing } from '#src/stores/folder/Listing.ts';
import type { Entry } from '#src/logic/files/entries/types.ts';

/** Noon of a day of December 2026, local. */
function day(date: number): number {
  return new Date(2026, 11, date, 12).getTime();
}

/** A file named `name`, changed as `patch` says. */
function entry(name: string, patch: Partial<Entry> = {}): Entry {
  return { name, path: `/x/${name}`, kind: 'file', size: 0, hidden: false, readonly: false, ...patch };
}

const rows = [entry('a', { modified: day(1) }), entry('b', { modified: day(28) }), entry('c'),
  entry('d', { modified: day(28), kind: 'dir' })];

test('a week starts on Monday, a month on its first day', () => {
  assert.equal(periodStart(day(27), 'week'), new Date(2026, 11, 21).getTime());
  assert.equal(periodStart(day(28), 'week'), new Date(2026, 11, 28).getTime());
  assert.equal(periodStart(day(28), 'month'), new Date(2026, 11, 1).getTime());
  assert.equal(periodStart(undefined, 'day'), null);
});

test('periods stand together, newest first, the undated last, the order within kept', () => {
  const newest = groupEntries(rows, 'day', { column: 'name', descending: false });
  assert.deepEqual(newest.map((row) => row.name), ['b', 'd', 'a', 'c']);
  const oldest = groupEntries(rows, 'day', { column: 'modified', descending: false });
  assert.deepEqual(oldest.map((row) => row.name), ['a', 'b', 'd', 'c']);
  assert.deepEqual(segmentsOf(newest, 'day').map((run) => [run.first, run.count]), [[0, 2], [2, 1], [3, 1]]);
  assert.deepEqual(segmentsOf(newest, 'none'), [{ start: null, first: 0, count: 4 }]);
});

test('near periods are named, older ones dated', () => {
  const now = day(28);
  assert.equal(periodName(periodStart(day(28), 'day'), 'day', now).key, 'today');
  assert.equal(periodName(periodStart(day(27), 'day'), 'day', now).key, 'yesterday');
  assert.equal(periodName(periodStart(day(27), 'week'), 'week', now).key, 'lastWeek');
  const old = periodName(periodStart(day(1), 'day'), 'day', now);
  assert.deepEqual(old, { key: 'dayOf', values: { date: '2026-12-01' } });
  assert.deepEqual(periodName(periodStart(day(1), 'month'), 'month', now), { key: 'month12', values: { year: 2026 } });
  assert.equal(periodName(null, 'day', now).key, 'noDate');
});

test('headings take room between the rows, the keys cross them in the same column', () => {
  const segments = [{ start: 2, first: 0, count: 4 }, { start: 1, first: 4, count: 5 }];
  const layout = new Layout(segments, { columns: 3, rowHeight: 10, headingHeight: 5 });
  assert.equal(layout.total, 50);
  assert.deepEqual([layout.topOf(0), layout.topOf(3), layout.topOf(4), layout.topOf(8)], [5, 15, 30, 40]);
  assert.deepEqual([layout.columnOf(4), layout.columnOf(8)], [0, 1]);
  assert.deepEqual(layout.spanOf(5), { top: 25, bottom: 40 });
  assert.equal(layout.step(1, 1), 3);
  assert.equal(layout.step(3, 1), 4);
  assert.equal(layout.step(8, -1), 5);
  assert.equal(layout.step(5, -1), 3);
  assert.equal(layout.step(8, 1), 8);
  assert.equal(layout.step(1, -1), 0);
  assert.equal(layout.indexAt(27), 4);
  const { first, end, headings } = layout.slice(30, 10, 0);
  assert.deepEqual([first, end], [4, 7]);
  assert.deepEqual(headings, [{ start: 1, first: 4, top: 25 }]);
  assert.deepEqual(new Layout([], { columns: 1, rowHeight: 10, headingHeight: 5 }).slice(0, 100).end, 0);
});

test('a half of a list holds the folders or the rest, made once', () => {
  const listing = new Listing(rows, 'day');
  assert.deepEqual(listing.part('dirs').rows.map((row) => row.name), ['d']);
  assert.deepEqual(listing.part('files').rows.map((row) => row.name), ['a', 'b', 'c']);
  assert.equal(listing.part('dirs'), listing.part('dirs'));
  assert.equal(listing.part('all'), listing);
  assert.equal(listing.part('files').by, 'day');
});
