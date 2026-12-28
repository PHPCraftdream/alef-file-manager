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
}

export type SortColumn = 'name' | 'size' | 'type' | 'modified';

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
