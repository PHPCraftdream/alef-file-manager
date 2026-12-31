import { compareNames } from './compareNames.ts';
import { extensionOf } from './extensionOf.ts';
import type { Arrangement, Entry, SortColumn } from './types.ts';

/** What the type column is ordered by. */
function typeOf(entry: Entry): string {
  return entry.kind === 'file' ? extensionOf(entry.name) : entry.kind;
}

/** The folder of the entry, with the separator at its end. */
function folderOf({ path, name }: Entry): string {
  return path.slice(0, path.length - name.length);
}

/** Order by one column; zero leaves it to the names. */
function compareColumn(a: Entry, b: Entry, column: SortColumn): number {
  switch (column) {
    case 'path':
      return compareNames(folderOf(a), folderOf(b));
    case 'size':
      return a.kind === 'dir' ? 0 : a.size - b.size;
    case 'modified':
      return (a.modified ?? 0) - (b.modified ?? 0);
    case 'type':
      return compareNames(typeOf(a), typeOf(b));
    default:
      return 0;
  }
}

/** A sorted copy; with `foldersFirst` folders lead in either direction, except in the order of the paths. */
export function sortEntries(entries: readonly Entry[], { sort, foldersFirst }: Arrangement): Entry[] {
  const sign = sort.descending ? -1 : 1;
  const leading = foldersFirst && sort.column !== 'path';

  /** Compares two entries the way the arrangement asks. */
  const compare = (a: Entry, b: Entry): number => {
    const folders = leading ? Number(b.kind === 'dir') - Number(a.kind === 'dir') : 0;
    return folders || sign * (compareColumn(a, b, sort.column) || compareNames(a.name, b.name));
  };
  return entries.toSorted(compare);
}
