import type { Entry } from '#src/logic/files/entries/types.ts';

/** Whether a filter lets the entry through: by its name, and what a search found by its path or line as well. */
export function passes({ name, path, found }: Entry, matches: (text: string) => boolean): boolean {
  if (matches(name)) return true;
  return found !== undefined && (matches(path) || (found.text !== undefined && matches(found.text)));
}
