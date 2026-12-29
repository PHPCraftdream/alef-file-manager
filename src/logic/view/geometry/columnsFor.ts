import type { SortColumn } from '#src/logic/files/entries/types.ts';

/** The columns of the table and the width each set needs: the names must stay readable. */
const SETS: readonly { from: number; columns: readonly SortColumn[] }[] = [
  { from: 620, columns: ['name', 'size', 'type', 'modified'] },
  { from: 420, columns: ['name', 'size', 'modified'] },
  { from: 280, columns: ['name', 'size'] },
  { from: 0, columns: ['name'] },
];

/** The columns a table of the width has room for. */
export function columnsFor(width: number): readonly SortColumn[] {
  let at = 0;
  while (width < SETS[at].from) at += 1;
  return SETS[at].columns;
}
