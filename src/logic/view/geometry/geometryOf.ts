import type { Geometry, ViewKind } from './types.ts';

const ITEMS = {
  table: { minWidth: 0, rowHeight: 28, iconSize: 32 },
  list: { minWidth: 240, rowHeight: 28, iconSize: 32 },
  icons: { minWidth: 112, rowHeight: 104, iconSize: 64 },
};

/** How the items of a view fill the given width. */
export function geometryOf(view: ViewKind, width: number): Geometry {
  const { minWidth, rowHeight, iconSize } = ITEMS[view];
  const columns = minWidth ? Math.max(1, Math.floor(width / minWidth)) : 1;
  return { columns, itemWidth: width / columns, rowHeight, iconSize };
}
