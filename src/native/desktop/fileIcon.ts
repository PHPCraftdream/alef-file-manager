import { shell } from '@alef-runtime/api/shell';
import type { IconTarget } from '#src/logic/files/icons/types.ts';

/** The system icon as PNG bytes. */
export async function fileIcon(target: IconTarget, size: 32 | 64): Promise<Uint8Array> {
  return (await shell.fileIcon(target, { size })).png;
}
