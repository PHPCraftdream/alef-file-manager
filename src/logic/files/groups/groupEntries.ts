import type { Entry, Sort } from '#src/logic/files/entries/types.ts';
import { periodStart } from './periodStart.ts';
import type { GroupBy } from './types.ts';

/** The entry alone, without what it was ordered by. */
function entryOf({ entry }: { entry: Entry }): Entry {
  return entry;
}

/**
 * The sorted entries with each period together: the newest period first, unless the list goes from the
 * oldest, and the undated ones last. Within a period the order stays.
 */
export function groupEntries(sorted: Entry[], by: GroupBy, sort: Sort): Entry[] {
  if (by === 'none') return sorted;
  const sign = sort.column === 'modified' && !sort.descending ? 1 : -1;
  const undated = sign * Infinity;
  const keyed = sorted.map((entry) => ({ entry, period: periodStart(entry.modified, by) ?? undated }));
  keyed.sort((a, b) => (a.period === b.period ? 0 : a.period < b.period ? -sign : sign));
  return keyed.map(entryOf);
}
