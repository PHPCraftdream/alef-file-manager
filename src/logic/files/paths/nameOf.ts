import { crumbs } from './crumbs.ts';

/** The last name of a path. */
export function nameOf(path: string): string {
  return crumbs(path).at(-1)?.name ?? path;
}
