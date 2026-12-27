/** One branch of one root: a folder under two roots opens separately. */
export function branchKey(root: string, path: string): string {
  return `${root}\n${path}`;
}
