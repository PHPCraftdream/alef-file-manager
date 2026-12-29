import type { History } from '#src/logic/nav/history/types.ts';
import type { Selection } from '#src/logic/view/selection/Selection.ts';
import type { Styled } from '#src/logic/view/style/types.ts';

/** Whether folders and files are listed together or in halves of their own. */
export type Parts = 'mixed' | 'beside' | 'stacked';

export interface Look extends Styled {
  parts: Parts;
}

/** One list of a tab: its folder, selection and look. */
export interface Pane extends Look {
  history: History;
  selection: Selection;
}

export interface Tab {
  id: string;
  /** A page in place of the lists. */
  page?: 'settings' | 'search';
  /** The folder a search page was opened on. */
  root?: string;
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
