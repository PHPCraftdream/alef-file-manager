import type { TReadonly } from '@react-carburetor/core';
import type { Pane, TabsState } from './types.ts';

/** A pane of the shown tab: the asked one, or the one that takes the commands. */
export function paneOf(state: TReadonly<TabsState>, index?: number): TReadonly<Pane> | undefined {
  const tab = state.tabs[state.active];
  return tab?.panes[index ?? tab.focus];
}
