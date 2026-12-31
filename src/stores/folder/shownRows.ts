import type { TReadonly } from '@react-carburetor/core';
import type { Entry } from '#src/logic/files/entries/types.ts';
import { matcherOf } from '#src/logic/files/filter/matcherOf.ts';
import { passes } from '#src/logic/files/filter/passes.ts';
import type { Pane } from '#src/stores/tabs/types.ts';

interface Rows {
  readonly rows: readonly Entry[];
}

/** What is needed of a listing. */
interface Sifted extends Rows {
  matching(filter: string | undefined): Rows;
}

/** The rows that the filters of the pane leave on screen, in the order of the whole list. */
export function shownRows(listing: Sifted, { parts, filters }: TReadonly<Pane>): readonly Entry[] {
  if (parts === 'mixed') return listing.matching(filters.all).rows;
  const [dirs, files] = [matcherOf(filters.dirs), matcherOf(filters.files)];
  if (!dirs && !files) return listing.rows;
  return listing.rows.filter((row) => {
    const matches = row.kind === 'dir' ? dirs : files;
    return !matches || passes(row, matches);
  });
}
