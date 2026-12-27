import { clipboard, type ClipboardFiles } from '@alef-runtime/api/clipboard';
import { AlefError } from '@alef-runtime/api/core';
import { fs, type TransferOptions } from '@alef-runtime/api/fs';
import { path } from '@alef-runtime/api/path';
import { shell } from '@alef-runtime/api/shell';
import type { Volume } from '@alef-runtime/api/types';
import type { Entry } from '../logic/entries.ts';
import type { IconTarget } from '../logic/icons.ts';

export type { Volume };
export type PlaceId = 'home' | 'desktop' | 'documents' | 'downloads';
export interface KnownPlace {
  id: PlaceId;
  path: string;
}

export const errorCode = (error: unknown): string => (error instanceof AlefError ? error.code : 'UNKNOWN');

/** The entries of a folder in disk order; aborting `signal` stops the reading. */
export const readFolder = (folder: string, signal: AbortSignal): AsyncGenerator<Entry> =>
  fs.readDirStream(folder, { signal });

/** Calls `changed` for every batch of events, `overflow` included: the folder is read again. */
export async function watchFolder(folder: string, signal: AbortSignal, changed: () => void): Promise<void> {
  for await (const event of fs.watch(folder, { signal })) {
    if (signal.aborted || !event) return;
    changed();
  }
}

export const listVolumes = (signal: AbortSignal): Promise<Volume[]> => fs.volumes({ signal });

export async function watchVolumes(signal: AbortSignal, changed: (type: string, root: string) => void): Promise<void> {
  for await (const event of fs.watchVolumes({ signal })) {
    if (signal.aborted) return;
    changed(event.type, event.volume.root);
  }
}

/** The well-known folders the system can name. */
export async function knownPlaces(): Promise<KnownPlace[]> {
  const ids: PlaceId[] = ['home', 'desktop', 'documents', 'downloads'];
  const found = await Promise.allSettled(ids.map(async id => ({ id, path: await path[id]() })));
  return found.flatMap(result => (result.status === 'fulfilled' ? [result.value] : []));
}

export const normalizePath = (text: string): Promise<string> => path.normalize(text);

/** Whether a link or a special entry leads to a folder. */
export const leadsToFolder = async (target: string): Promise<boolean> => (await fs.stat(target)).kind === 'dir';

/** What a double click does on the desktop: a program is started, a document opened. */
export const openFile = (target: string): Promise<void> => shell.launch(target);

export const writeClipboardFiles = (paths: string[], operation: 'copy' | 'cut'): Promise<void> =>
  clipboard.writeFiles(paths, { operation });

export const readClipboardFiles = (signal: AbortSignal): Promise<ClipboardFiles> => clipboard.readFiles({ signal });

export const isFolder = async (target: string): Promise<boolean> => (await fs.lstat(target)).kind === 'dir';

/** Never replaces what is at `to`. */
export const transferEntry = (operation: 'copy' | 'cut', from: string, to: string, options: TransferOptions): Promise<void> =>
  operation === 'cut' ? fs.rename(from, to, options) : fs.copy(from, to, options);

export const fileIcon = async (target: IconTarget): Promise<Uint8Array> =>
  (await shell.fileIcon(target, { size: 32 })).png;
