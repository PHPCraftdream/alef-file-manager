import type { ProjectPane, ProjectTab } from '#src/logic/project/types.ts';
import { newPane } from './newPane.ts';
import type { Pane, Tab } from './types.ts';

/** A list as it was saved. */
function paneFrom(saved: ProjectPane): Pane {
  return newPane(saved.path, saved);
}

/** The tabs of the saved ones, numbered after `serial`. */
export function tabsOf(saved: readonly ProjectTab[], serial: number): Tab[] {
  return saved.map(({ panes, focus }, at) => ({ id: `tab-${serial + at + 1}`, focus, panes: panes.map(paneFrom) }));
}
