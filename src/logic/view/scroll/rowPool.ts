/**
 * How many entries can be on screen at once, overscan included. Rows keyed by their number modulo this
 * are reused while the list scrolls, instead of being made anew for every other entry.
 */
export function rowPool(height: number, rowHeight: number, columns: number, overscan = 6): number {
  return (Math.ceil(height / rowHeight) + 2 * overscan + 1) * columns;
}
