import type { History } from './types.ts';

/** A history that begins at the folder. */
export function startHistory(path: string): History {
  return { back: [], current: { path, focus: null }, forward: [] };
}
