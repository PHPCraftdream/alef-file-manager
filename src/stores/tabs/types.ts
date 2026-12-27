import type { Sort } from '#src/logic/files/entries/types.ts';
import type { History } from '#src/logic/nav/history/types.ts';
import type { ViewKind } from '#src/logic/view/geometry/types.ts';
import type { Selection } from '#src/logic/view/selection/Selection.ts';

export interface Look {
  sort: Sort;
  view: ViewKind;
}

export interface Tab extends Look {
  id: string;
  history: History;
  selection: Selection;
}

export interface TabsState {
  order: string[];
  active: string;
  tabs: Record<string, Tab>;
  /** How many tabs were ever opened. */
  serial: number;
}
