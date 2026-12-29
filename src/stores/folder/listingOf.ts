import { arrangeEntries } from '#src/logic/files/entries/arrangeEntries.ts';
import type { Arrangement, Entry } from '#src/logic/files/entries/types.ts';
import { Listing } from './Listing.ts';
import type { Half } from '#src/logic/view/style/types.ts';
import type { Order } from './types.ts';

/** How the whole list is arranged, and each half that has an order of its own. */
export interface Arranged extends Arrangement {
  halves: Record<Half, Order> | null;
}

/** The entries as the arrangement asks; a half is arranged when it is asked for. */
export function listingOf(entries: readonly Entry[], { halves, ...whole }: Arranged): Listing {
  const half = halves && ((part: Half) => {
    const own = { ...whole, ...halves[part] };
    const kind = entries.filter((entry) => (entry.kind === 'dir') === (part === 'dirs'));
    return new Listing(arrangeEntries(kind, own), own.group);
  });
  return new Listing(arrangeEntries(entries, whole), whole.group, half);
}
