import type { Layout } from '#src/logic/view/layout/Layout.ts';

/** A list and where its entries stand. */
export interface Laid {
  rows: readonly { path: string }[];
  layout: Layout;
}

/** The scroll that keeps the first visible entry in place after the list changed. */
export function anchorScroll(before: Laid, after: Laid, scrollTop: number): number {
  if (scrollTop <= 0) return 0;
  const positions = new Map<string, number>();
  for (let at = 0; at < after.rows.length; at++) positions.set(after.rows[at].path, at);
  for (let at = before.layout.indexAt(scrollTop); at < before.rows.length; at++) {
    const found = positions.get(before.rows[at].path);
    if (found === undefined) continue;
    return Math.max(0, scrollTop + after.layout.topOf(found) - before.layout.topOf(at));
  }
  return scrollTop;
}
