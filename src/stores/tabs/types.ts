import type { Sort } from '#src/logic/files/entries/types.ts';
import type { GroupBy } from '#src/logic/files/groups/types.ts';
import type { History } from '#src/logic/nav/history/types.ts';
import type { ViewKind } from '#src/logic/view/geometry/types.ts';
import type { Selection } from '#src/logic/view/selection/Selection.ts';

/** Whether folders and files are listed together or in halves of their own. */
export type Parts = 'mixed' | 'beside' | 'stacked';

export interface Look {
  sort: Sort;
  view: ViewKind;
  group: GroupBy;
  parts: Parts;
}

/** One list of a tab: its folder, selection and look. */
export interface Pane extends Look {
  history: History;
  selection: Selection;
}

export interface Tab {
  id: string;
  /** One list, or two side by side. */
  panes: Pane[];
  /** The pane that takes the commands. */
  focus: number;
}

export interface TabsState {
  order: string[];
  active: string;
  tabs: Record<string, Tab>;
  /** How many tabs were ever opened. */
  serial: number;
}
