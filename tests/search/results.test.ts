import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Entry } from '#src/logic/files/entries/types.ts';
import { columnsFor } from '#src/logic/view/geometry/columnsFor.ts';
import { Pacer } from '#src/search/results/Pacer.ts';
import { ResultsStore } from '#src/search/results/ResultsStore.ts';
import { defaultSettings } from '#src/stores/settings/defaultSettings.ts';
import { restoreSettings } from '#src/stores/settings/restoreSettings.ts';

/** A hit in the folder; its line when the content was searched. */
function hit(folder: string, name: string, text?: string): Entry {
  const kind = name.includes('.') ? 'file' : 'dir';
  const found = text === undefined ? {} : { line: 1, text };
  return { name, path: `${folder}/${name}`, kind, size: 0, hidden: false, readonly: false, found };
}

/** The path of the row. */
const pathOf = ({ path }: Entry): string => path;

/** The paths of the rows. */
const paths = (rows: readonly Entry[]): string[] => rows.map(pathOf);

const HITS = [hit('/b', 'one.txt', 'needle'), hit('/a/10', 'x.txt'), hit('/a/9', 'z.txt'), hit('/a/9', 'sub')];
const WAY = { showHidden: true, foldersFirst: true, group: 'none', halves: null } as const;

test('hits go to the list at once, then once in a pause, and the last ones are not lost', () => {
  const timers: { millis: number; run: () => void }[] = [];
  let shown = 0;
  let stopped = 0;
  const pacer = new Pacer((millis, run) => {
    timers.push({ millis, run });
    return () => stopped++;
  }, 2000, () => shown++);
  pacer.ask();
  pacer.ask();
  pacer.ask();
  assert.equal(shown, 1);
  assert.equal(timers[0].millis, 2000);
  timers[0].run();
  assert.equal(shown, 2);
  timers[1].run();
  assert.equal(shown, 2);
  pacer.ask();
  assert.equal(shown, 3);
  pacer.end();
  assert.equal(stopped, 1);
});

test('hits are ordered by the folder and then the name, folders among files, or by another column', () => {
  const store = new ResultsStore();
  const results = { path: 'tab-1', status: 'ready', entries: HITS } as const;
  store.show(results, { ...WAY, sort: { column: 'path', descending: false } });
  assert.deepEqual(paths(store.getData().listing.rows), ['/a/9/sub', '/a/9/z.txt', '/a/10/x.txt', '/b/one.txt']);
  store.show(results, { ...WAY, sort: { column: 'name', descending: true } });
  assert.deepEqual(paths(store.getData().listing.rows), ['/a/9/sub', '/a/9/z.txt', '/a/10/x.txt', '/b/one.txt']);
  assert.deepEqual(paths(store.getData().listing.part('dirs').rows), ['/a/9/sub']);
  assert.equal(store.getData().revision, 2);
});

test('the filter of hits looks at the name, the path and the matching line', () => {
  const store = new ResultsStore();
  store.show({ path: 'tab-1', status: 'reading', entries: HITS },
    { ...WAY, sort: { column: 'path', descending: false } });
  const { listing } = store.getData();
  assert.deepEqual(paths(listing.matching('/a/10').rows), ['/a/10/x.txt']);
  assert.deepEqual(paths(listing.matching('needle').rows), ['/b/one.txt']);
  assert.deepEqual(paths(listing.matching('z.*').rows), ['/a/9/z.txt']);
});

test('the path is a column of the hits only, and their look is remembered apart', () => {
  assert.deepEqual(columnsFor(900, true), ['name', 'path', 'size', 'type', 'modified']);
  assert.deepEqual(columnsFor(300, true), ['name', 'path']);
  assert.ok(!columnsFor(900).includes('path'));
  const sort = { column: 'path', descending: true };
  const search = { view: 'list', sort, group: 'day', parts: 'stacked', halves: null };
  const settings = restoreSettings({ sort, search }, defaultSettings());
  assert.deepEqual(settings.search, search);
  assert.equal(settings.sort.column, 'name');
});
