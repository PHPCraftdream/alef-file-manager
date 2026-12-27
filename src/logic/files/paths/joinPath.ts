import { isWindows } from './os/isWindows.ts';

/** `name` inside `folder`, with the separator the folder uses. */
export function joinPath(folder: string, name: string): string {
  const separator = isWindows(folder) ? '\\' : '/';
  return /[\\/]$/.test(folder) ? folder + name : folder + separator + name;
}
