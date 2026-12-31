import type { History } from '#src/logic/nav/history/types.ts';
import type { Selection } from '#src/logic/view/selection/Selection.ts';
import type { Part } from '#src/stores/folder/types.ts';
import type { Styled } from '#src/logic/view/style/types.ts';

/** Whether folders and files are listed together or in halves of their own. */
export type Parts = 'mixed' | 'beside' | 'stacked';

export interface Look extends Styled {
  parts: Parts;
}

/** What is typed to filter each list of a pane by name; nothing for a list whose filter is closed. */
export type Filters = Partial<Record<Part, string>>;

/** One list of a tab: its folder, selection, filters and look. */
export interface Pane extends Look {
  history: History;
  selection: Selection;
  filters: Filters;
}

export interface Tab {
  id: string;
  /** A page in place of the lists. */
  page?: 'settings' | 'search';
  /** The folder a search page was opened on. */
  root?: string;
  /** The list of a search page; the id of the tab stands for its folder. */
  results?: Pane;
  /** One list, or two side by side; none on a page. */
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
