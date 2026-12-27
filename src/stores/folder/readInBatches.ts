import type { Entry } from '#src/logic/files/entries/types.ts';
import { errorCode } from '#src/native/desktop/errorCode.ts';
import { readFolder } from '#src/native/fs/readFolder.ts';
import type { Batch } from './types.ts';

const BATCH = 500;

export interface Reading {
  path: string;
  /** Whether the folder is new on screen: then it appears batch by batch. */
  fresh: boolean;
  signal: AbortSignal;
  publish: (batch: Batch) => void;
}

/** Reads a folder and publishes it; each publication sorts the whole list, so they get rarer. */
export async function readInBatches({ path, fresh, signal, publish }: Reading): Promise<void> {
  const entries: Entry[] = [];
  let published = 0;
  let pause = 200;
  try {
    for await (const entry of readFolder(path, signal)) {
      if (signal.aborted) return;
      entries.push(entry);
      if (!fresh || entries.length % BATCH !== 0 || Date.now() - published < pause) continue;
      if (published) pause *= 1.5;
      published = Date.now();
      publish({ entries: entries.slice(), status: 'reading', error: '' });
    }
    if (!signal.aborted) publish({ entries, status: 'ready', error: '' });
  } catch (failure) {
    if (!signal.aborted) publish({ entries: [], status: 'error', error: errorCode(failure) });
  }
}
