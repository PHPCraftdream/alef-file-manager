import type { SortColumn } from '#src/logic/files/entries/types.ts';

/** The columns of the table and the width each set needs: the names must stay readable. */
const SETS: readonly { from: number; columns: readonly SortColumn[] }[] = [
  { from: 620, columns: ['name', 'size', 'type', 'modified'] },
  { from: 420, columns: ['name', 'size', 'modified'] },
  { from: 280, columns: ['name', 'size'] },
  { from: 0, columns: ['name'] },
];

/** The same for what a search found: where it lies comes before its size and date. */
const FOUND: typeof SETS = [
  { from: 860, columns: ['name', 'path', 'size', 'type', 'modified'] },
  { from: 660, columns: ['name', 'path', 'size', 'modified'] },
  { from: 500, columns: ['name', 'path', 'modified'] },
  { from: 260, columns: ['name', 'path'] },
  { from: 0, columns: ['name'] },
];

/** The columns a table of the width has room for; `found` for what a search found. */
export function columnsFor(width: number, found = false): readonly SortColumn[] {
  const sets = found ? FOUND : SETS;
  let at = 0;
  while (width < sets[at].from) at += 1;
  return sets[at].columns;
}
