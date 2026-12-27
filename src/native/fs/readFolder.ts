import { fs } from '@alef-runtime/api/fs';
import type { Entry } from '#src/logic/files/entries/types.ts';

/** The entries of a folder in disk order; aborting `signal` stops the reading. */
export function readFolder(folder: string, signal: AbortSignal): AsyncGenerator<Entry> {
  return fs.readDirStream(folder, { signal });
}
