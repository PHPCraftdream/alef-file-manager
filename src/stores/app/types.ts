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
  /** Whether the path is being typed. */
  editing: boolean;
  /** Whether the settings of the tree are open. */
  configuring: boolean;
}
