import type { Language } from '#src/i18n/types.ts';
import type { Sort } from '#src/logic/files/entries/types.ts';
import type { GroupBy } from '#src/logic/files/groups/types.ts';
import type { ViewKind } from '#src/logic/view/geometry/types.ts';
import type { Halves } from '#src/logic/view/style/types.ts';
import type { Look, Parts } from '#src/stores/tabs/types.ts';

export type Theme = 'dark' | 'light' | 'contrast';

export interface Settings {
  language: Language;
  theme: Theme;
  showHidden: boolean;
  foldersFirst: boolean;
  /** The view, the order and the grouping a new tab starts with. */
  view: ViewKind;
  sort: Sort;
  group: GroupBy;
  parts: Parts;
  /** The same of the folders and files halves; `null` while they follow the whole list. */
  halves: Halves | null;
  /** How a new search tab shows what it finds. */
  search: Look;
  sidebar: boolean;
  sidebarWidth: number;
  showPlaces: boolean;
  showDisks: boolean;
  showPinned: boolean;
  /** Whether the tree opens the way to the shown folder. */
  follow: boolean;
  pinned: string[];
}

export type Switch =
  | 'showHidden'
  | 'foldersFirst'
  | 'sidebar'
  | 'showPlaces'
  | 'showDisks'
  | 'showPinned'
  | 'follow';
