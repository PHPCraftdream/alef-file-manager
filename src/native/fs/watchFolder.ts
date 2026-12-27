import { fs } from '@alef-runtime/api/fs';

/** Calls `changed` for every batch of events, `overflow` included: the folder is read again. */
export async function watchFolder(folder: string, signal: AbortSignal, changed: () => void): Promise<void> {
  for await (const event of fs.watch(folder, { signal })) {
    if (signal.aborted || !event) return;
    changed();
  }
}
