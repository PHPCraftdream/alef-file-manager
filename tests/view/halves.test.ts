import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Entry } from '#src/logic/files/entries/types.ts';
import { restyle } from '#src/logic/view/style/restyle.ts';
import { styleOf } from '#src/logic/view/style/styleOf.ts';
import { listingOf } from '#src/stores/folder/listingOf.ts';
import { defaultSettings } from '#src/stores/settings/defaultSettings.ts';
import { restoreSettings } from '#src/stores/settings/restoreSettings.ts';

/** An entry of the kind, of the size. */
function entry(name: string, kind: Entry['kind'], size = 0): Entry {
  return { name, path: `/x/${name}`, kind, size, hidden: false, readonly: false };
}

/** The name of the row. */
function nameOf(row: Entry): string {
  return row.name;
}

/** The names of the rows. */
function names(rows: readonly Entry[]): string[] {
  return rows.map(nameOf);
}

test('halves follow the whole list until one of them is changed, then each keeps its own', () => {
  const look = defaultSettings();
  restyle(look, 'all', { view: 'list' });
  assert.equal(styleOf(look, 'files').view, 'list');
  restyle(look, 'files', { view: 'icons', sort: { column: 'size', descending: true } });
  restyle(look, 'all', { view: 'table', group: 'week' });
  const [whole, dirs, files] = (['all', 'dirs', 'files'] as const).map((part) => styleOf(look, part));
  assert.deepEqual([whole.view, dirs.view, files.view], ['table', 'list', 'icons']);
  assert.deepEqual([whole.sort.column, dirs.sort.column, files.sort.column], ['name', 'name', 'size']);
  assert.deepEqual([dirs.group, files.group], ['none', 'none']);
});

test('each half of a listing is in its own order', () => {
  const entries = [entry('a', 'dir'), entry('b', 'dir'), entry('c', 'file', 1), entry('d', 'file', 9)];
  const byName = { sort: { column: 'name', descending: true }, group: 'none' } as const;
  const bySize = { sort: { column: 'size', descending: true }, group: 'none' } as const;
  const whole = { showHidden: false, foldersFirst: true, group: 'none', sort: defaultSettings().sort } as const;
  const listing = listingOf(entries, { ...whole, halves: { dirs: byName, files: bySize } });
  assert.deepEqual(names(listing.rows), ['a', 'b', 'c', 'd']);
  assert.deepEqual(names(listing.part('dirs').rows), ['b', 'a']);
  assert.deepEqual(names(listing.part('files').rows), ['d', 'c']);
  assert.deepEqual(names(listingOf(entries, { ...whole, halves: null }).part('files').rows), ['c', 'd']);
});

/** The halves read from what was saved. */
function read(halves: unknown) {
  return restoreSettings({ halves }, defaultSettings()).halves;
}

test('saved styles of the halves are taken only whole', () => {
  const style = { view: 'icons', group: 'day', sort: { column: 'size', descending: true } };
  assert.deepEqual(read({ dirs: style, files: style })?.files, style);
  assert.equal(read({ dirs: style }), null);
  assert.equal(read({ dirs: style, files: { ...style, view: 'globe' } }), null);
});
