import { paste } from '#src/logic/files/paste/paste.ts';
import { readClipboardFiles } from '#src/native/desktop/readClipboardFiles.ts';
import { isFolder } from '#src/native/fs/isFolder.ts';
import { transferEntry } from '#src/native/fs/transferEntry.ts';
import type { Transfer } from './types.ts';

export interface PasteRun {
  folder: string;
  signal: AbortSignal;
  show: (transfer: Transfer) => void;
}

/** Pastes the clipboard into the folder and tells how far it got. */
export async function runPaste({ folder, signal, show }: PasteRun): Promise<void> {
  const { paths, operation } = await readClipboardFiles(signal);
  const current: Transfer = { operation, name: '', index: 0, total: paths.length, percent: null };

  /** An entry begins. */
  const started = (index: number, name: string): void => {
    Object.assign(current, { index, name, percent: null });
    show({ ...current });
  };

  /** Bytes of the entry arrive. */
  const onProgress = ({ bytes, totalBytes }: { bytes: number; totalBytes: number }): void => {
    show({ ...current, percent: totalBytes > 0 ? Math.floor((bytes / totalBytes) * 100) : null });
  };

  /** Copies or moves one entry. */
  const transfer = (from: string, to: string): Promise<void> =>
    transferEntry({ operation, from, to }, { signal, onProgress });
  await paste({ paths, operation, folder }, { isFolder, started, transfer }, signal);
}
