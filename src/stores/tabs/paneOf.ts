import type { TReadonly } from '@react-carburetor/core';
import { RESULTS } from '#src/search/results/resultsPane.ts';
import type { Pane, TabsState } from './types.ts';

/** A list of the shown tab: the asked one, or the pane with a folder that takes the commands. */
export function paneOf(state: TReadonly<TabsState>, index?: number): TReadonly<Pane> | undefined {
  const tab = state.tabs[state.active];
  return index === RESULTS ? tab?.results : tab?.panes[index ?? tab.focus];
}
