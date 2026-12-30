import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Entry } from '#src/logic/files/entries/types.ts';
import { matcherOf } from '#src/logic/files/filter/matcherOf.ts';
import { refilter } from '#src/logic/files/filter/refilter.ts';
import { Listing } from '#src/stores/folder/Listing.ts';
import { shownRows } from '#src/stores/folder/shownRows.ts';
import { defaultSettings } from '#src/stores/settings/defaultSettings.ts';
import { newPane } from '#src/stores/tabs/newPane.ts';

/** An entry with the name; a folder when the name has no dot. */
function entry(name: string): Entry {
  const kind = name.includes('.') ? 'file' : 'dir';
  return { name, path: `/x/${name}`, kind, size: 0, hidden: false, readonly: false };
}

/** The names the filter lets through. */
function left(filter: string, names: readonly string[]): string[] {
  const matches = matcherOf(filter);
  return names.filter((name) => matches?.(name) ?? true);
}

test('a filter takes every word in any order, whatever the case, or a mask of the whole name', () => {
  const names = ['Отчёт за март.PDF', 'март.txt', 'a+b (1).pdf', 'pdf notes'];
  assert.deepEqual(left('МАРТ отчет', names), ['Отчёт за март.PDF']);
  assert.deepEqual(left('*.pdf', names), ['Отчёт за март.PDF', 'a+b (1).pdf']);
  assert.deepEqual(left('a+b (?).*', names), ['a+b (1).pdf']);
  assert.deepEqual(left('+b (', names), ['a+b (1).pdf']);
  assert.equal(matcherOf('  '), null);
  assert.equal(matcherOf(undefined), null);
});

test('each half is filtered by its own filter', () => {
  const listing = new Listing(['alpha', 'beta', 'alpha.txt', 'beta.txt'].map(entry));
  const pane = newPane('/x', { ...defaultSettings(), parts: 'beside' });
  assert.deepEqual(pane.filters, {});
  pane.filters = { all: 'nothing', dirs: 'al', files: 'be' };
  assert.deepEqual(shownRows(listing, pane).map((row) => row.name), ['alpha', 'beta.txt']);
  assert.deepEqual(listing.part('dirs').matching('al').rows.map((row) => row.name), ['alpha']);
  assert.equal(listing.matching(''), listing);
  assert.equal(listing.matching('al'), listing.matching('al'));
});

test('halves share the filter of the whole list, and give back only a common one', () => {
  assert.deepEqual(refilter({ all: 'a' }, 'mixed', 'stacked'), { dirs: 'a', files: 'a' });
  assert.deepEqual(refilter({ dirs: 'a', files: 'a' }, 'beside', 'mixed'), { all: 'a' });
  assert.deepEqual(refilter({ dirs: 'a', files: 'b' }, 'beside', 'mixed'), {});
  assert.equal(refilter({ dirs: 'a' }, 'beside', 'stacked').dirs, 'a');
  assert.deepEqual(refilter({}, 'mixed', 'beside'), {});
});
