export type EntryKind = 'file' | 'dir' | 'symlink' | 'other';

export interface Entry {
  name: string;
  path: string;
  kind: EntryKind;
  size: number;
  modified?: number;
  hidden: boolean;
  readonly: boolean;
}

export type SortColumn = 'name' | 'size' | 'type' | 'modified';
export interface Sort {
  column: SortColumn;
  descending: boolean;
}

const isDigit = (code: number) => code >= 48 && code <= 57;
const fold = (text: string) => text.toLowerCase().replaceAll('ё', 'е');

function digitsEnd(text: string, from: number): number {
  let at = from;
  while (at < text.length && isDigit(text.charCodeAt(at))) at++;
  return at;
}

function compareFolded(a: string, b: string): number {
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    const x = a.charCodeAt(i);
    const y = b.charCodeAt(j);
    if (isDigit(x) && isDigit(y)) {
      const endA = digitsEnd(a, i);
      const endB = digitsEnd(b, j);
      const left = a.slice(i, endA).replace(/^0+/, '');
      const right = b.slice(j, endB).replace(/^0+/, '');
      if (left.length !== right.length) return left.length - right.length;
      if (left !== right) return left < right ? -1 : 1;
      i = endA;
      j = endB;
    } else {
      if (x !== y) return x - y;
      i++;
      j++;
    }
  }
  return (a.length - i) - (b.length - j);
}

/** Natural order, case-insensitive; equal spellings are ordered by code units, so the order is total. */
export function compareNames(a: string, b: string): number {
  return compareFolded(fold(a), fold(b)) || (a < b ? -1 : a > b ? 1 : 0);
}

/** Lower-case extension without the dot; a leading dot is not an extension. */
export function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

const typeOf = (entry: Entry) => (entry.kind === 'file' ? extensionOf(entry.name) : entry.kind);

function compareColumn(a: Entry, b: Entry, column: SortColumn): number {
  switch (column) {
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

/** A sorted copy; folders come first in either direction. */
export function sortEntries(entries: readonly Entry[], { column, descending }: Sort): Entry[] {
  const sign = descending ? -1 : 1;
  return [...entries].sort((a, b) =>
    Number(b.kind === 'dir') - Number(a.kind === 'dir')
    || sign * (compareColumn(a, b, column) || compareNames(a.name, b.name)));
}

export function visibleEntries(entries: readonly Entry[], showHidden: boolean, sort: Sort): Entry[] {
  return sortEntries(showHidden ? entries : entries.filter(entry => !entry.hidden), sort);
}

export function nextSort(sort: Sort, column: SortColumn): Sort {
  return { column, descending: sort.column === column && !sort.descending };
}
