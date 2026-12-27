import { compareNames } from '#src/logic/files/entries/compareNames.ts';
import type { Entry } from '#src/logic/files/entries/types.ts';
import type { TreeFolder } from './types.ts';

/** Orders tree folders by name. */
function byName(a: TreeFolder, b: TreeFolder): number {
  return compareNames(a.name, b.name);
}

/** The folders among the entries, in the order of the tree. */
export function foldersOf(entries: readonly Entry[]): TreeFolder[] {
  const folders: TreeFolder[] = [];
  for (const { kind, name, path, hidden } of entries) {
    if (kind === 'dir') folders.push({ name, path, hidden });
  }
  return folders.toSorted(byName);
}
