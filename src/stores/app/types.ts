import type { WindowState } from '#src/native/window.ts';

export interface Notice {
  key: 'openDenied' | 'openFailed' | 'transferFailed';
  code: string;
}

/** A menu of the actions on a folder of the path, opened at the pointer. */
export interface FolderMenu {
  x: number;
  y: number;
  path: string;
  /** The pane the menu was opened in. */
  pane: number;
}

/** A window of its own over the application. */
export type Dialog =
  | { kind: 'newFolder'; parent: string; pane: number; open: boolean }
  | { kind: 'properties'; path: string };

export interface AppState {
  menu: FolderMenu | null;
  dialog: Dialog | null;
  window: WindowState | null;
  /** A failure of the application itself. */
  error: string;
  /** An action that did not work out. */
  notice: Notice | null;
  /** The pane whose path is being typed, if any. */
  editing: number | null;
  /** Whether the settings of the tree are open. */
  configuring: boolean;
}
