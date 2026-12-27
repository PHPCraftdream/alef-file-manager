export type Operation = 'copy' | 'cut';

export interface PasteActions {
  /** Whether the source is a folder itself, a link to one is not. */
  isFolder: (path: string) => Promise<boolean>;
  /** Copies or moves; rejects with `code` `ALREADY_EXISTS` when the target name is taken. */
  transfer: (from: string, to: string) => Promise<void>;
  /** Called before each entry, `index` from 0. */
  started: (index: number, name: string) => void;
}

export interface PasteJob {
  paths: readonly string[];
  operation: Operation;
  folder: string;
}
