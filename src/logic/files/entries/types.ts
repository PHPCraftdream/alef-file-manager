import type { GroupBy } from '#src/logic/files/groups/types.ts';

export type EntryKind = 'file' | 'dir' | 'symlink' | 'other';

export interface Entry {
  name: string;
  path: string;
  kind: EntryKind;
  size: number;
  modified?: number;
  hidden: boolean;
  readonly: boolean;
  /** Only of what a search found. */
  found?: Found;
}

/** The matching line and its part around the match, when a search looked into the files. */
export interface Found {
  line?: number;
  text?: string;
}

/** `path` is the folder of the entry: a column of what a search found. */
export type SortColumn = 'name' | 'path' | 'size' | 'type' | 'modified';

export interface Sort {
  column: SortColumn;
  descending: boolean;
}

export interface Arrangement {
  showHidden: boolean;
  foldersFirst: boolean;
  sort: Sort;
  group: GroupBy;
}
