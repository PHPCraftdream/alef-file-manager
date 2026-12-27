import { Carburetor, bind } from '@react-carburetor/core';
import type { Operation } from '#src/logic/files/paste/types.ts';
import { errorCode } from '#src/native/desktop/errorCode.ts';
import { writeClipboardFiles } from '#src/native/desktop/writeClipboardFiles.ts';
import { runPaste } from './runPaste.ts';
import type { Transfer, TransferEvents, TransferState } from './types.ts';

/** Shows how far the paste got. */
function progress(draft: TransferState, transfer: Transfer | null): void {
  draft.transfer = transfer;
}

/** The clipboard: files are put on it and pasted from it, one paste at a time. */
export class TransferStore extends Carburetor<TransferState, TransferEvents> {
  #running: AbortController | null = null;

  /** Starts idle. */
  constructor() {
    super({ transfer: null });
  }

  /** Puts the paths on the clipboard. */
  put(paths: readonly string[], operation: Operation): void {
    if (paths.length) void writeClipboardFiles(paths, operation).catch(this.fail);
  }

  /** Brings what is on the clipboard into the folder. */
  async paste(folder: string): Promise<void> {
    if (this.#running) return;
    const controller = new AbortController();
    this.#running = controller;
    try {
      await runPaste({ folder, signal: controller.signal, show: this.show });
    } catch (failure) {
      if (!controller.signal.aborted) this.fail(failure);
    } finally {
      this.#running = null;
      this.update(progress, null);
      this.emit('done', null);
    }
  }

  /** Stops the running paste. */
  @bind
  cancel(): void {
    this.#running?.abort();
  }

  /** Ends the running paste with the store. */
  protected didDispose(): void {
    this.cancel();
  }

  /** Shows a step of the paste. */
  @bind
  private show(transfer: Transfer): void {
    this.update(progress, transfer);
  }

  /** Passes a failure on. */
  @bind
  private fail(failure: unknown): void {
    this.emit('failed', errorCode(failure));
  }
}
