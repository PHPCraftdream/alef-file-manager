export interface Crumb {
  name: string;
  path: string;
}

const isWindows = (path: string) => /^[A-Za-z]:|^\\\\/.test(path);

/** The path from its root down: a drive, a UNC share or `/`. */
export function crumbs(path: string): Crumb[] {
  const windows = isWindows(path);
  const separator = windows ? '\\' : '/';
  const parts = path.split(windows ? /[\\/]+/ : /\/+/).filter(Boolean);
  let root: string;
  let rootName: string;
  if (path.startsWith('\\\\')) {
    rootName = `\\\\${parts.splice(0, 2).join('\\')}`;
    root = rootName;
  } else if (windows) {
    rootName = parts.shift() ?? path;
    root = `${rootName}\\`;
  } else if (path.startsWith('/')) {
    rootName = root = '/';
  } else {
    return path ? [{ name: path, path }] : [];
  }
  const result: Crumb[] = [{ name: rootName, path: root }];
  let current = root;
  for (const name of parts) {
    current = current.endsWith(separator) ? current + name : current + separator + name;
    result.push({ name, path: current });
  }
  return result;
}

/** `null` at a root. */
export function parentOf(path: string): string | null {
  return crumbs(path).at(-2)?.path ?? null;
}

export function isWithin(path: string, root: string): boolean {
  const base = crumbs(root);
  const parts = crumbs(path);
  const fold = (text: string) => (isWindows(root) ? text.toLowerCase() : text);
  return base.length > 0 && base.length <= parts.length && fold(base.at(-1)!.path) === fold(parts[base.length - 1].path);
}

/** What the user typed into the path field, with `~` for the home folder. */
export function expandHome(input: string, home: string): string {
  const text = input.trim();
  if (text === '~') return home;
  return /^~[\\/]/.test(text) && home ? home + text.slice(1) : text;
}

export function nameOf(path: string): string {
  return crumbs(path).at(-1)?.name ?? path;
}

export function joinPath(folder: string, name: string): string {
  const separator = isWindows(folder) ? '\\' : '/';
  return /[\\/]$/.test(folder) ? folder + name : folder + separator + name;
}

export function isSamePath(a: string, b: string): boolean {
  return isWithin(a, b) && isWithin(b, a);
}
