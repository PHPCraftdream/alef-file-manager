import { clipboard, type ClipboardFiles } from '@alef-runtime/api/clipboard';

/** The files on the clipboard and whether they were copied or cut. */
export function readClipboardFiles(signal: AbortSignal): Promise<ClipboardFiles> {
  return clipboard.readFiles({ signal });
}
