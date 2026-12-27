import type { Viewport } from './virtualRange.ts';

/** The smallest scroll that shows row `index` whole. */
export function revealScroll(index: number, { scrollTop, height, rowHeight }: Omit<Viewport, 'count'>): number {
  const top = index * rowHeight;
  if (top < scrollTop) return top;
  const bottom = top + rowHeight;
  return bottom > scrollTop + height ? bottom - height : scrollTop;
}
