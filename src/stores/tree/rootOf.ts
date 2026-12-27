import { isWithin } from '#src/logic/files/paths/isWithin.ts';

/** The deepest of the roots that holds the path. */
export function rootOf(roots: readonly string[], path: string): string | null {
  let found: string | null = null;
  for (const root of roots) {
    if (isWithin(path, root) && (found === null || root.length > found.length)) found = root;
  }
  return found;
}
