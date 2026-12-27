import { crumbs } from './crumbs.ts';
import { isWindows } from './os/isWindows.ts';

/** Whether `path` is `root` itself or lies below it. */
export function isWithin(path: string, root: string): boolean {
  const base = crumbs(root);
  const parts = crumbs(path);
  if (base.length === 0 || base.length > parts.length) return false;
  const left = base[base.length - 1].path;
  const right = parts[base.length - 1].path;
  return isWindows(root) ? left.toLowerCase() === right.toLowerCase() : left === right;
}
