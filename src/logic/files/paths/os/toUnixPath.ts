/** The path with forward slashes: `D:\a` becomes `D:/a`, a UNC share `//server/share`. */
export function toUnixPath(path: string): string {
  return path.replace(/\\/g, '/');
}
