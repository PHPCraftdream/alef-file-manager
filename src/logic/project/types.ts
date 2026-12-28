import type { Look } from '#src/stores/tabs/types.ts';

/** One list of a saved tab: its folder and how it shows it. */
export interface ProjectPane extends Look {
  path: string;
}

export interface ProjectTab {
  panes: ProjectPane[];
  focus: number;
}

/** The workspace a project file holds. */
export interface Project {
  tabs: ProjectTab[];
  /** The number of the shown tab. */
  active: number;
  showHidden: boolean;
  foldersFirst: boolean;
  sidebar: boolean;
  sidebarWidth: number;
}
