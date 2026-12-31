import type { TReadonly } from '@react-carburetor/core';
import type { Style } from '#src/logic/view/style/types.ts';
import { RESULTS } from '#src/search/results/resultsPane.ts';
import type { SearchesState } from '#src/search/types.ts';
import type { Settings } from '#src/stores/settings/types.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import type { TabsState } from '#src/stores/tabs/types.ts';

/** The folder of a pane of the shown tab; nothing for a pane that is not there. */
const pathOf = (state: TReadonly<TabsState>, index?: number): string =>
  paneOf(state, index)?.history.current.path ?? '';

/** One order as a word. */
const wordOf = ({ sort, group }: TReadonly<Style>): string => `${sort.column} ${sort.descending} ${group}`;

/** The order of a pane of the shown tab, as one comparable word. */
const orderOf = (state: TReadonly<TabsState>, index: number): string => {
  const pane = paneOf(state, index);
  if (!pane) return '';
  const styles = pane.halves ? [pane, pane.halves.dirs, pane.halves.files] : [pane];
  return styles.map(wordOf).join();
};

export const selectors = {
  /** The open tabs as one comparable word. */
  open: (state: TReadonly<TabsState>): string => state.order.join(' '),
  /** The language of the interface. */
  language: (settings: TReadonly<Settings>): string => settings.language,
  /** The colours of the interface. */
  theme: (settings: TReadonly<Settings>): string => settings.theme,
  /** The folder that takes the commands. */
  shownPath: (state: TReadonly<TabsState>): string => pathOf(state),
  /** The folder of the first pane. */
  leftPath: (state: TReadonly<TabsState>): string => pathOf(state, 0),
  /** The folder of the second pane. */
  rightPath: (state: TReadonly<TabsState>): string => pathOf(state, 1),
  /** The order of the first pane. */
  leftOrder: (state: TReadonly<TabsState>): string => orderOf(state, 0),
  /** The order of the second pane. */
  rightOrder: (state: TReadonly<TabsState>): string => orderOf(state, 1),
  /** The shown search and the order of its results. */
  resultsOrder: (state: TReadonly<TabsState>): string => `${state.active} ${orderOf(state, RESULTS)}`,
  /** How far the searches are, as one comparable word. */
  found: ({ searches }: TReadonly<SearchesState>): string =>
    Object.keys(searches).map((id) => `${id} ${searches[id].batch} ${searches[id].status}`).join(),
  /** The settings that change what is listed. */
  listed: (settings: TReadonly<Settings>): string => `${settings.showHidden} ${settings.foldersFirst}`,
  /** The settings that change what the tree opens by itself. */
  following: ({ follow, showPlaces, showDisks }: TReadonly<Settings>): string =>
    `${follow} ${showPlaces} ${showDisks}`,
};
