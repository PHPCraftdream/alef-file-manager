export interface Viewport {
  scrollTop: number;
  height: number;
  rowHeight: number;
  count: number;
}

/** Rows to render: `[first, end)`, with `overscan` rows on both sides. */
export function virtualRange({ scrollTop, height, rowHeight, count }: Viewport, overscan = 6) {
  const top = Math.min(Math.max(0, scrollTop), Math.max(0, count * rowHeight - height));
  return {
    first: Math.max(0, Math.floor(top / rowHeight) - overscan),
    end: Math.min(count, Math.ceil((top + height) / rowHeight) + overscan),
  };
}
