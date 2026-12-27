import { fs } from '@alef-runtime/api/fs';
import { numberedName } from '#src/logic/files/paste/numberedName.ts';
import { joinPath } from '#src/logic/files/paths/joinPath.ts';

const LIMIT = 1000;

/** Makes a folder; a taken name gets a number. Returns the path of the new folder. */
export async function createFolder(parent: string, name: string): Promise<string> {
  for (let number = 1; ; number++) {
    const path = joinPath(parent, number === 1 ? name : numberedName(name, number, true));
    try {
      await fs.mkdir(path);
      return path;
    } catch (failure) {
      if ((failure as { code?: unknown }).code !== 'ALREADY_EXISTS' || number >= LIMIT) throw failure;
    }
  }
}
