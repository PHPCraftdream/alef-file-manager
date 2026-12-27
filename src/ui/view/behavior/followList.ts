import type { Geometry } from '#src/logic/view/geometry/types.ts';
import { anchorScroll } from '#src/logic/view/scroll/anchorScroll.ts';
import { revealScroll } from '#src/logic/view/scroll/revealScroll.ts';
import type { Listed } from '#src/stores/folder/Listing.ts';

export interface Shown extends Geometry {
  listing: Listed;
  path: string;
  revision: number;
  cursor: string | null;
}

/** Scrolls to the top for a new folder, keeps the place in an updated one, shows a moved cursor. */
export function followList(element: HTMLElement, before: Shown | null, after: Shown): void {
  const { listing, columns, rowHeight, cursor, path, revision } = after;
  if (before && before.path !== path) element.scrollTop = 0;
  else if (before && before.revision !== revision) {
    const anchor = { scrollTop: element.scrollTop, rowHeight, columns };
    element.scrollTop = anchorScroll(before.listing.rows, listing.rows, anchor);
  }
  const index = listing.indexOf(cursor);
  // Only a moved cursor scrolls the list; updates of the folder do not.
  const moved = !before || before.cursor !== cursor || before.listing.indexOf(cursor) < 0;
  if (index < 0 || !moved) return;
  const viewport = { scrollTop: element.scrollTop, height: element.clientHeight, rowHeight };
  element.scrollTop = revealScroll(Math.floor(index / columns), viewport);
}
