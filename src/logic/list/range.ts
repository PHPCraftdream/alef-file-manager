/** Rows to render: `[first, end)`. */
export function virtualRange(scrollTop: number, viewport: number, rowHeight: number, count: number, overscan = 6) {
  const top = Math.min(Math.max(0, scrollTop), Math.max(0, count * rowHeight - viewport));
  return {
    first: Math.max(0, Math.floor(top / rowHeight) - overscan),
    end: Math.min(count, Math.ceil((top + viewport) / rowHeight) + overscan),
  };
}

/** The smallest scroll that shows row `index` whole. */
export function revealScroll(index: number, scrollTop: number, viewport: number, rowHeight: number): number {
  const top = index * rowHeight;
  if (top < scrollTop) return top;
  const bottom = top + rowHeight;
  return bottom > scrollTop + viewport ? bottom - viewport : scrollTop;
}

/** The scroll that keeps the first visible row in place after the list changed. */
export function anchorScroll(
  before: readonly { path: string }[], after: readonly { path: string }[], scrollTop: number, rowHeight: number,
): number {
  if (scrollTop <= 0) return 0;
  const first = Math.floor(scrollTop / rowHeight);
  const positions = new Map(after.map((row, index) => [row.path, index]));
  for (let at = first; at < before.length; at++) {
    const found = positions.get(before[at].path);
    if (found !== undefined) return Math.max(0, scrollTop + (found - at) * rowHeight);
  }
  return scrollTop;
}
