/** Whether the path is written the Windows way: a drive or a share. */
export function isWindows(path: string): boolean {
  return /^[A-Za-z]:|^\\\\/.test(path);
}
