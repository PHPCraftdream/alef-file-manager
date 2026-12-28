import type { Layout } from '#src/logic/view/layout/Layout.ts';

export interface Move {
  key: string;
  index: number;
  /** Rows in one page. */
  page: number;
  rtl: boolean;
  layout: Layout;
}

/** How many rows down a key leads. */
function linesOf({ key, page }: Move): number {
  switch (key) {
    case 'ArrowDown': return 1;
    case 'ArrowUp': return -1;
    case 'PageDown': return page;
    case 'PageUp': return -page;
    default: return 0;
  }
}

/** How many entries to the side a key leads; only a grid has sides. */
function sideOf({ key, rtl, layout }: Move): number {
  if (layout.columns === 1) return 0;
  const forward = rtl ? -1 : 1;
  if (key === 'ArrowRight') return forward;
  return key === 'ArrowLeft' ? -forward : 0;
}

/** The entry a navigation key leads to; `null` for other keys or an empty list. */
export function moveIndex(move: Move): number | null {
  const { key, index, layout } = move;
  const { count } = layout;
  if (count === 0) return null;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  const lines = linesOf(move);
  const side = sideOf(move);
  if (lines === 0 && side === 0) return null;
  if (index < 0) return 0;
  return lines === 0 ? Math.min(count - 1, Math.max(0, index + side)) : layout.step(index, lines);
}
