import type { WindowState } from '#src/native/window.ts';

export interface Notice {
  key: 'openDenied' | 'openFailed' | 'transferFailed';
  code: string;
}

export interface AppState {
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
