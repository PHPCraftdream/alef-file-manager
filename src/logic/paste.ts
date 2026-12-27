import { isSamePath, joinPath, nameOf, parentOf } from './paths.ts';

export type Operation = 'copy' | 'cut';

export interface PasteActions {
  /** Whether the source is a folder itself, a link to one is not. */
  isFolder: (path: string) => Promise<boolean>;
  /** Copies or moves; rejects with `code` `ALREADY_EXISTS` when the target name is taken. */
  transfer: (from: string, to: string) => Promise<void>;
  /** Called before each entry, `index` from 0. */
  started: (index: number, name: string) => void;
}

const LIMIT = 1000;

/** `photo (2).jpg`; a folder and a dot file keep the number at the end. */
export function numberedName(name: string, number: number, isFolder: boolean): string {
  const dot = isFolder ? -1 : name.lastIndexOf('.');
  return dot > 0 ? `${name.slice(0, dot)} (${number})${name.slice(dot)}` : `${name} (${number})`;
}

/** Brings the entries into `folder`; nothing is replaced, a taken name gets a number. */
export async function paste(
  paths: readonly string[],
  operation: Operation,
  folder: string,
  actions: PasteActions,
  signal: AbortSignal,
): Promise<void> {
  for (const [index, from] of paths.entries()) {
    signal.throwIfAborted();
    const parent = parentOf(from);
    const home = parent !== null && isSamePath(parent, folder);
    // Moved to where it already is.
    if (home && operation === 'cut') continue;
    const name = nameOf(from);
    actions.started(index, name);
    const isFolder = await actions.isFolder(from);
    // A copy next to its source cannot take the name of the source.
    for (let number = home ? 2 : 1; ; number++) {
      const target = joinPath(folder, number === 1 ? name : numberedName(name, number, isFolder));
      try {
        await actions.transfer(from, target);
        break;
      } catch (failure) {
        if ((failure as { code?: unknown }).code !== 'ALREADY_EXISTS' || number >= LIMIT) throw failure;
      }
    }
  }
}
