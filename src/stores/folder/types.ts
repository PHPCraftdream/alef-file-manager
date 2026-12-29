import type { Arrangement, Entry } from '#src/logic/files/entries/types.ts';
import type { Half } from '#src/logic/view/style/types.ts';
import type { Listing } from './Listing.ts';

/** Which entries a list shows. */
export type Part = 'all' | Half;

/** The order of one list. */
export type Order = Pick<Arrangement, 'sort' | 'group'>;

export type FolderStatus = 'loading' | 'reading' | 'ready' | 'error';

export interface FolderState {
  /** The folder of the listing; it lags behind the wanted one until there is something to show. */
  path: string;
  status: FolderStatus;
  error: string;
  /** Grows with every update in place: the list keeps its scroll position then. */
  revision: number;
  listing: Listing;
  watching: boolean;
}

export interface Batch {
  entries: readonly Entry[];
  status: FolderStatus;
  error: string;
}

export interface Loaded {
  path: string;
  entries: readonly Entry[];
}
