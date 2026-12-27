import { isWindows } from './os/isWindows.ts';

export interface Crumb {
  name: string;
  path: string;
}

/** The first crumb and the names below it; `null` for a relative path. */
function split(path: string): { root: Crumb; rest: string[] } | null {
  const windows = isWindows(path);
  const parts = path.split(windows ? /[\\/]+/ : /\/+/).filter(Boolean);
  if (path.startsWith('\\\\')) {
    const share = `\\\\${parts.slice(0, 2).join('\\')}`;
    return { root: { name: share, path: share }, rest: parts.slice(2) };
  }
  if (windows) {
    const name = parts[0] ?? path;
    return { root: { name, path: `${name}\\` }, rest: parts.slice(1) };
  }
  return path.startsWith('/') ? { root: { name: '/', path: '/' }, rest: parts } : null;
}

/** The path from its root down: a drive, a UNC share or `/`. */
export function crumbs(path: string): Crumb[] {
  const parts = split(path);
  if (!parts) return path ? [{ name: path, path }] : [];
  const separator = isWindows(path) ? '\\' : '/';
  const result: Crumb[] = [parts.root];
  let current = parts.root.path;
  for (const name of parts.rest) {
    current = current.endsWith(separator) ? current + name : current + separator + name;
    result.push({ name, path: current });
  }
  return result;
}
