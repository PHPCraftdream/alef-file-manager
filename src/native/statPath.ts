import { fs } from '@alef-runtime/api/fs';

export interface Facts {
  folder: boolean;
  /** Bytes of a file; nothing for a folder. */
  size: number;
  /** How many entries a folder holds; `null` for a file and for a folder that cannot be read. */
  entries: number | null;
  modified?: number;
  created?: number;
  readonly: boolean;
}

/** How many entries were read. */
function count(found: readonly unknown[]): number {
  return found.length;
}

/** The answer for a folder that cannot be read. */
function unknown(): null {
  return null;
}

/** What is known about the path. */
export async function statPath(path: string): Promise<Facts> {
  const { kind, size, modified, created, readonly } = await fs.stat(path);
  const folder = kind === 'dir';
  const entries = folder ? await fs.readDir(path).then(count, unknown) : null;
  return { folder, size, entries, modified, created, readonly };
}
