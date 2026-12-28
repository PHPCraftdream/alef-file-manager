import type { TReadonly } from '@react-carburetor/core';
import type { Settings } from '#src/stores/settings/types.ts';
import type { Pane, TabsState } from '#src/stores/tabs/types.ts';
import type { ProjectPane } from './types.ts';

/** What is kept of one list: the folder it shows now, not the way it came there. */
function paneOf({ history, view, sort, group, parts }: TReadonly<Pane>): ProjectPane {
  const { column, descending } = sort;
  return { path: history.current.path, view, sort: { column, descending }, group, parts };
}

/** The file of a project: the open tabs and what every list shows. */
export function projectText(state: TReadonly<TabsState>, settings: TReadonly<Settings>): string {
  const { showHidden, foldersFirst, sidebar, sidebarWidth } = settings;
  const tabs = state.order.map((id) => ({ focus: state.tabs[id].focus, panes: state.tabs[id].panes.map(paneOf) }));
  const active = state.order.indexOf(state.active);
  const project = { alefProject: 1, active, showHidden, foldersFirst, sidebar, sidebarWidth, tabs };
  return `${JSON.stringify(project, null, 2)}\n`;
}
