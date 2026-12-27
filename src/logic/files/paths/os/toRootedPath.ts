import { toUnixPath } from './toUnixPath.ts';

/** The path from a single root: `D:\a` becomes `/D/a`; other paths only get forward slashes. */
export function toRootedPath(path: string): string {
  return toUnixPath(path).replace(/^([A-Za-z]):/, '/$1').replace(/(?<=^\/[A-Za-z])\/$/, '');
}
