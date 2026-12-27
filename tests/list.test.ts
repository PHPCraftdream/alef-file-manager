import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDate } from '#src/logic/view/format/formatDate.ts';
import { formatSize } from '#src/logic/view/format/formatSize.ts';
import { summarize } from '#src/logic/view/format/summarize.ts';
import { geometryOf } from '#src/logic/view/geometry/geometryOf.ts';
import { anchorScroll } from '#src/logic/view/scroll/anchorScroll.ts';
import { thumbOf } from '#src/logic/view/scroll/thumbOf.ts';
import { rowPool } from '#src/logic/view/scroll/rowPool.ts';
import { revealScroll } from '#src/logic/view/scroll/revealScroll.ts';
import { virtualRange } from '#src/logic/view/scroll/virtualRange.ts';
import { moveIndex, type Move } from '#src/logic/view/selection/moveIndex.ts';
import { select } from '#src/logic/view/selection/select.ts';
import { Selection } from '#src/logic/view/selection/Selection.ts';
import { typeAhead } from '#src/logic/view/selection/typeAhead.ts';

const rows = ['a', 'b', 'c', 'd'].map((name) => ({ name, path: name }));

/** The selected paths in order. */
function picked(selection: Selection): string[] {
  return [...selection.selected].toSorted();
}

test('single, toggle and range selection', () => {
  const one = select(new Selection(), rows, 1, 'single');
  assert.deepEqual(picked(select(one, rows, 3, 'range')), ['b', 'c', 'd']);
  const two = select(one, rows, 3, 'toggle');
  assert.deepEqual(picked(two), ['b', 'd']);
  assert.deepEqual(picked(select(two, rows, 2, 'range-add')), ['b', 'c', 'd']);
  assert.equal(select(one, rows, 2, 'cursor').cursor, 'c');
});

test('navigation keys stay inside the list, sideways too in a grid', () => {
  const move: Move = { key: 'ArrowDown', index: -1, count: 4, page: 2, columns: 1, rtl: false };
  assert.equal(moveIndex(move), 0);
  assert.equal(moveIndex({ ...move, key: 'PageDown', index: 3 }), 3);
  assert.equal(moveIndex({ ...move, key: 'PageUp', index: 1 }), 0);
  assert.equal(moveIndex({ ...move, key: 'End', index: 0 }), 3);
  assert.equal(moveIndex({ ...move, key: 'ArrowRight', index: 0 }), null);
  assert.equal(moveIndex({ ...move, key: 'Home', count: 0 }), null);
  const grid = { ...move, columns: 3, count: 10, index: 4 };
  assert.equal(moveIndex(grid), 7);
  assert.equal(moveIndex({ ...grid, key: 'ArrowRight' }), 5);
  assert.equal(moveIndex({ ...grid, key: 'ArrowRight', rtl: true }), 3);
  assert.equal(moveIndex({ ...grid, index: -1 }), 0);
});

test('typing jumps to a name, a repeated letter cycles', () => {
  const list = [{ name: 'apple' }, { name: 'Avocado' }, { name: 'banana' }];
  assert.equal(typeAhead(list, 0, 'a'), 1);
  assert.equal(typeAhead(list, 1, 'aa'), 0);
  assert.equal(typeAhead(list, 0, 'av'), 1);
  assert.equal(typeAhead(list, 0, 'z'), null);
});

test('only the rows in view are rendered, of 100 000 too', () => {
  const view = { scrollTop: 0, height: 280, rowHeight: 28, count: 100_000 };
  assert.deepEqual(virtualRange(view, 2), { first: 0, end: 12 });
  assert.deepEqual(virtualRange({ ...view, scrollTop: 2_800_000 }, 2), { first: 99_988, end: 100_000 });
  assert.equal(revealScroll(20, view), 308);
  assert.equal(revealScroll(0, { ...view, scrollTop: 100 }), 0);
});

test('an update keeps the first visible entry in place', () => {
  const after = [{ path: 'new' }, ...rows];
  assert.equal(anchorScroll(rows, after, { scrollTop: 30, rowHeight: 28, columns: 1 }), 58);
  assert.equal(anchorScroll(rows, after, { scrollTop: 0, rowHeight: 28, columns: 1 }), 0);
  assert.equal(anchorScroll(rows, after, { scrollTop: 30, rowHeight: 28, columns: 2 }), 30);
});

test('a view decides how many entries stand in a row', () => {
  assert.equal(geometryOf('table', 1000).columns, 1);
  assert.equal(geometryOf('list', 1000).columns, 4);
  assert.equal(geometryOf('icons', 100).columns, 1);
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

test('the thumb of a scrollbar follows the place in the list', () => {
  assert.equal(thumbOf(0, 100, 100), null);
  assert.deepEqual(thumbOf(0, 100, 1000), { size: 32, offset: 0, ratio: 900 / 68 });
  assert.deepEqual(thumbOf(900, 100, 1000), { size: 32, offset: 68, ratio: 900 / 68 });
  assert.deepEqual(thumbOf(50, 200, 300), { size: 133, offset: 34, ratio: 100 / 67 });
});

test('the rows on screen fit their pool, so a scrolled list reuses them', () => {
  const view = { height: 600, rowHeight: 28, count: 10_000 };
  const pool = rowPool(view.height, view.rowHeight, 1);
  for (const scrollTop of [0, 1, 27, 5_003, 279_400]) {
    const { first, end } = virtualRange({ ...view, scrollTop });
    assert.ok(end - first <= pool, `${end - first} rows in a pool of ${pool}`);
  }
});
