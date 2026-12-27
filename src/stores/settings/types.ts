import type { Language } from '#src/i18n/types.ts';
import type { Sort } from '#src/logic/files/entries/types.ts';
import type { ViewKind } from '#src/logic/view/geometry/types.ts';

export type Theme = 'dark' | 'light' | 'contrast';

export interface Settings {
  language: Language;
  theme: Theme;
  showHidden: boolean;
  foldersFirst: boolean;
  /** The view and the order a new tab starts with. */
  view: ViewKind;
  sort: Sort;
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
