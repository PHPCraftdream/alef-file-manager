import type { TReadonly } from '@react-carburetor/core';
import { copyHalves } from '#src/logic/view/style/copyHalves.ts';
import { copyStyle } from '#src/logic/view/style/copyStyle.ts';
import type { Settings } from '#src/stores/settings/types.ts';
import type { Pane, TabsState } from '#src/stores/tabs/types.ts';
import type { ProjectPane } from './types.ts';

/** What is kept of one list: the folder it shows now, not the way it came there. */
function paneOf(pane: TReadonly<Pane>): ProjectPane {
  const { history, parts, halves } = pane;
  return { path: history.current.path, ...copyStyle(pane), parts, halves: copyHalves(halves) };
}

/** The file of a project: the open tabs and what every list shows. */
export function projectText(state: TReadonly<TabsState>, settings: TReadonly<Settings>): string {
  const { showHidden, foldersFirst, sidebar, sidebarWidth } = settings;
  // The pages are not part of a workspace; from one of them the tab before it counts as shown.
  const listed = state.order.filter((id) => state.tabs[id].panes.length > 0);
  const tabs = listed.map((id) => ({ focus: state.tabs[id].focus, panes: state.tabs[id].panes.map(paneOf) }));
  const before = state.order.slice(0, state.order.indexOf(state.active) + 1);
  const active = Math.max(0, before.filter((id) => listed.includes(id)).length - 1);
  const project = { alefProject: 1, active, showHidden, foldersFirst, sidebar, sidebarWidth, tabs };
  return `${JSON.stringify(project, null, 2)}\n`;
}
