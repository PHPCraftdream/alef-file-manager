import { extensionOf } from '#src/logic/files/entries/extensionOf.ts';
import type { Entry } from '#src/logic/files/entries/types.ts';

/** One icon per kind or extension. */
export function iconKey(entry: Pick<Entry, 'kind' | 'name'>): string {
  if (entry.kind === 'dir') return 'folder';
  const extension = entry.kind === 'file' ? extensionOf(entry.name) : '';
  return /^[a-z0-9_+-]{1,64}$/.test(extension) ? `.${extension}` : 'file';
}
