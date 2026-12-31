import { Carburetor } from '@react-carburetor/core';
import type { Entry } from '#src/logic/files/entries/types.ts';
import { Listing } from '#src/stores/folder/Listing.ts';
import { listingOf, type Arranged } from '#src/stores/folder/listingOf.ts';
import type { FolderState, FolderStatus } from '#src/stores/folder/types.ts';

/** What a search has found so far. */
export interface Results {
  /** The id of the tab, which stands for the folder. */
  path: string;
  status: FolderStatus;
  entries: readonly Entry[];
}

/** Puts the rows on screen. */
function receive(draft: FolderState, { path, status }: Results, listing: Listing): void {
  draft.path = path;
  draft.status = status;
  draft.listing = listing;
  draft.revision += 1;
}

/** What the shown search found, arranged like a folder. */
export class ResultsStore extends Carburetor<FolderState> {
  /** Starts with nothing to show. */
  constructor() {
    super({ path: '', status: 'loading', error: '', revision: 0, listing: new Listing(), watching: true });
  }

  /** Lists what was found in the asked order. */
  show(results: Results, arrangement: Arranged): void {
    this.update(receive, results, listingOf(results.entries, arrangement));
  }
}
