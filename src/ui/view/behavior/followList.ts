import type { Layout } from '#src/logic/view/layout/Layout.ts';
import { anchorScroll } from '#src/logic/view/scroll/anchorScroll.ts';
import { revealScroll } from '#src/logic/view/scroll/revealScroll.ts';
import type { Listed } from '#src/stores/folder/Listing.ts';

export interface Shown {
  listing: Listed;
  layout: Layout;
  path: string;
  revision: number;
  /** What the names are filtered by. */
  filter: string | undefined;
  cursor: string | null;
}

/** Scrolls to the top for a new folder or filter, keeps the place in an updated one, shows a moved cursor. */
export function followList(element: HTMLElement, before: Shown | null, after: Shown): void {
  const { listing, layout, cursor, path, revision, filter } = after;
  const sifted = before !== null && before.filter !== filter;
  if (sifted || (before && before.path !== path)) element.scrollTop = 0;
  else if (before && before.revision !== revision) {
    const was = { rows: before.listing.rows, layout: before.layout };
    element.scrollTop = anchorScroll(was, { rows: listing.rows, layout }, element.scrollTop);
  }
  const index = listing.indexOf(cursor);
  // Only a moved cursor scrolls the list; updates of the folder do not.
  const moved = !before || sifted || before.cursor !== cursor || before.listing.indexOf(cursor) < 0;
  if (index < 0 || !moved) return;
  element.scrollTop = revealScroll(layout.spanOf(index), element.scrollTop, element.clientHeight);
}
