import { clipboard } from '@alef-runtime/api/clipboard';
import type { Operation } from '#src/logic/files/paste/types.ts';

/** Puts files on the clipboard. */
export function writeClipboardFiles(paths: readonly string[], operation: Operation): Promise<void> {
  return clipboard.writeFiles([...paths], { operation });
}
