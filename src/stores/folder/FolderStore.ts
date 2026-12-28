import { Carburetor, bind } from '@react-carburetor/core';
import { arrangeEntries } from '#src/logic/files/entries/arrangeEntries.ts';
import type { Arrangement, Entry } from '#src/logic/files/entries/types.ts';
import { errorCode } from '#src/native/desktop/errorCode.ts';
import { watchFolder } from '#src/native/fs/watchFolder.ts';
import { Listing } from './Listing.ts';
import { readInBatches } from './readInBatches.ts';
import type { Batch, FolderState, Loaded } from './types.ts';

const DEBOUNCE = 250;

/** Publishes what was read. */
function receive(draft: FolderState, path: string, batch: Batch, listing: Listing): void {
  if (draft.path === path && batch.status !== 'error') draft.revision += 1;
  draft.path = path;
  draft.status = batch.status;
  draft.error = batch.error;
  draft.listing = listing;
}

/** Publishes the rows in another order. */
function reorder(draft: FolderState, listing: Listing): void {
  draft.listing = listing;
  draft.revision += 1;
}

/** Says whether changes of the folder arrive by themselves. */
function watched(draft: FolderState, watching: boolean): void {
  draft.watching = watching;
}

/** The folder on screen: it is read, watched and arranged. */
export class FolderStore extends Carburetor<FolderState, { loaded: Loaded }> {
  #wanted = '';
  #entries: readonly Entry[] = [];
  #arrangement: Arrangement = {
    showHidden: false, foldersFirst: true, group: 'none', sort: { column: 'name', descending: false },
  };
  #controller: AbortController | null = null;
  #cancelTimer: (() => void) | null = null;
  #running = false;
  #dirty = false;
  /** Whether what is on screen is a half-read list. */
  #partial = false;

  /** Starts with nothing to show. */
  constructor() {
    super({ path: '', status: 'loading', error: '', revision: 0, listing: new Listing(), watching: true });
  }

  /** Reads and watches another folder; an empty path ends the watch of a pane that is gone. */
  show(path: string): void {
    if (path === this.#wanted) return;
    this.#stop();
    this.#wanted = path;
    if (!path) {
      this.#controller = null;
      return;
    }
    const controller = new AbortController();
    this.#controller = controller;
    this.update(watched, true);
    void watchFolder(path, controller.signal, this.changed).catch(this.unwatched.bind(this, controller.signal));
    void this.#run();
  }

  /** Reads the folder again. */
  @bind
  refresh(): void {
    void this.#run();
  }

  /** Lists the same entries in another way. */
  arrange(arrangement: Arrangement): void {
    this.#arrangement = arrangement;
    this.update(reorder, this.#list());
  }

  /** Ends the reading and the watch. */
  protected didDispose(): void {
    this.#stop();
  }

  /** The entries as the arrangement asks. */
  #list(): Listing {
    return new Listing(arrangeEntries(this.#entries, this.#arrangement), this.#arrangement.group);
  }

  /** Gives up the folder that was wanted. */
  #stop(): void {
    this.#controller?.abort();
    this.#cancelTimer?.();
    this.#cancelTimer = null;
    this.#running = false;
  }

  /** One reading at a time; what changes meanwhile asks for one more. */
  async #run(): Promise<void> {
    const controller = this.#controller;
    if (!controller) return;
    if (this.#running) {
      this.#dirty = true;
      return;
    }
    this.#running = true;
    do {
      this.#dirty = false;
      await this.#read(controller.signal);
    } while (this.#dirty && !controller.signal.aborted);
    if (controller === this.#controller) this.#running = false;
  }

  /** A new folder appears batch by batch; a shown one is replaced once, when it is whole. */
  #read(signal: AbortSignal): Promise<void> {
    const path = this.#wanted;
    const fresh = this.data.path !== path || this.#partial;
    return readInBatches({ path, fresh, signal, publish: this.#publish.bind(this, path) });
  }

  /** Puts a batch on screen. */
  #publish(path: string, batch: Batch): void {
    this.#entries = batch.entries;
    this.#partial = batch.status === 'reading';
    this.update(receive, path, batch, this.#list());
    if (batch.status === 'ready') this.emit('loaded', { path, entries: batch.entries });
  }

  /** Reads again a little after a change: changes come in bursts. */
  @bind
  private changed(): void {
    this.#cancelTimer ??= this.after(DEBOUNCE, this.elapsed);
  }

  /** The pause after a change is over. */
  @bind
  private elapsed(): void {
    this.#cancelTimer = null;
    this.refresh();
  }

  /** A folder that cannot be read says so itself; one that cannot be watched is marked. */
  private unwatched(signal: AbortSignal, failure: unknown): void {
    if (!signal.aborted && errorCode(failure) === 'NOT_AVAILABLE') this.update(watched, false);
  }
}
