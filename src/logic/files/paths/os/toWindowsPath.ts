/** The path with backslashes. */
export function toWindowsPath(path: string): string {
  return path.replace(/\//g, '\\');
}
