import { groupEntries } from '#src/logic/files/groups/groupEntries.ts';
import { sortEntries } from './sortEntries.ts';
import type { Arrangement, Entry } from './types.ts';

/** Whether the entry is shown without asking for hidden files. */
function isShown(entry: Entry): boolean {
  return !entry.hidden;
}

/** The entries to list, in their order. */
export function arrangeEntries(entries: readonly Entry[], arrangement: Arrangement): Entry[] {
  const shown = arrangement.showHidden ? entries : entries.filter(isShown);
  return groupEntries(sortEntries(shown, arrangement), arrangement.group, arrangement.sort);
}
