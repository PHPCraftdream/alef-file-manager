import type { IconTarget } from './types.ts';

/** What the system is asked for under an icon key. */
export function iconTarget(key: string): IconTarget {
  if (key.startsWith('.')) return { extension: key.slice(1) };
  return { kind: key as 'folder' | 'file' | 'drive' };
}
