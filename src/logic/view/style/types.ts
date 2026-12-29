import type { Sort } from '#src/logic/files/entries/types.ts';
import type { GroupBy } from '#src/logic/files/groups/types.ts';
import type { ViewKind } from '#src/logic/view/geometry/types.ts';

/** How one list shows its entries. */
export interface Style {
  sort: Sort;
  view: ViewKind;
  group: GroupBy;
}

/** A half of a list split into folders and files. */
export type Half = 'dirs' | 'files';

export type Halves = Record<Half, Style>;

/** The style of the whole list, and of its halves once one of them was given its own. */
export interface Styled extends Style {
  halves: Halves | null;
}
