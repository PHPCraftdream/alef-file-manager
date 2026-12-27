import { crumbs } from './crumbs.ts';

/** `null` at a root. */
export function parentOf(path: string): string | null {
  return crumbs(path).at(-2)?.path ?? null;
}
