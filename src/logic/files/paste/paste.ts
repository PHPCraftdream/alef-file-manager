import { isSamePath } from '#src/logic/files/paths/isSamePath.ts';
import { joinPath } from '#src/logic/files/paths/joinPath.ts';
import { nameOf } from '#src/logic/files/paths/nameOf.ts';
import { parentOf } from '#src/logic/files/paths/parentOf.ts';
import { numberedName } from './numberedName.ts';
import type { PasteActions, PasteJob } from './types.ts';

const LIMIT = 1000;

interface Placement {
  from: string;
  folder: string;
  /** The first number to try; 1 means the name as it is. */
  first: number;
}

/** Puts one entry into the folder under the first free name. */
async function place({ from, folder, first }: Placement, actions: PasteActions): Promise<void> {
  const name = nameOf(from);
  const isFolder = await actions.isFolder(from);
  for (let number = first; ; number++) {
    const target = joinPath(folder, number === 1 ? name : numberedName(name, number, isFolder));
    try {
      await actions.transfer(from, target);
      return;
    } catch (failure) {
      if ((failure as { code?: unknown }).code !== 'ALREADY_EXISTS' || number >= LIMIT) throw failure;
    }
  }
}

/** Brings the entries into the folder; nothing is replaced, a taken name gets a number. */
export async function paste(job: PasteJob, actions: PasteActions, signal: AbortSignal): Promise<void> {
  const { paths, operation, folder } = job;
  for (const [index, from] of paths.entries()) {
    signal.throwIfAborted();
    const parent = parentOf(from);
    const home = parent !== null && isSamePath(parent, folder);
    // Moved to where it already is.
    if (home && operation === 'cut') continue;
    actions.started(index, nameOf(from));
    // A copy next to its source cannot take the name of the source.
    await place({ from, folder, first: home ? 2 : 1 }, actions);
  }
}
