import { fs } from '@alef-runtime/api/fs';

/** Whether a link or a special entry leads to a folder. */
export async function leadsToFolder(target: string): Promise<boolean> {
  return (await fs.stat(target)).kind === 'dir';
}
