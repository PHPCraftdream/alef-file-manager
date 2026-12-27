import { fs } from '@alef-runtime/api/fs';

/** Whether the entry is a folder itself, a link to one is not. */
export async function isFolder(target: string): Promise<boolean> {
  return (await fs.lstat(target)).kind === 'dir';
}
