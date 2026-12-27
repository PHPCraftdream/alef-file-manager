export interface Anchor {
  scrollTop: number;
  rowHeight: number;
  /** Entries in one row. */
  columns: number;
}

/** The scroll that keeps the first visible entry in place after the list changed. */
export function anchorScroll(
  before: readonly { path: string }[],
  after: readonly { path: string }[],
  { scrollTop, rowHeight, columns }: Anchor,
): number {
  if (scrollTop <= 0) return 0;
  const first = Math.floor(scrollTop / rowHeight) * columns;
  const positions = new Map<string, number>();
  for (let at = 0; at < after.length; at++) positions.set(after[at].path, at);
  for (let at = first; at < before.length; at++) {
    const found = positions.get(before[at].path);
    if (found === undefined) continue;
    const moved = Math.floor(found / columns) - Math.floor(at / columns);
    return Math.max(0, scrollTop + moved * rowHeight);
  }
  return scrollTop;
}
