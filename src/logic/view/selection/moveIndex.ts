export interface Move {
  key: string;
  index: number;
  count: number;
  /** Rows in one page. */
  page: number;
  /** Entries in one row. */
  columns: number;
  rtl: boolean;
}

/** How far a key leads from the current entry; `null` for other keys. */
function stepOf({ key, page, columns, rtl }: Move): number | null {
  const side = columns > 1 ? (rtl ? -1 : 1) : 0;
  switch (key) {
    case 'ArrowDown': return columns;
    case 'ArrowUp': return -columns;
    case 'ArrowRight': return side || null;
    case 'ArrowLeft': return -side || null;
    case 'PageDown': return page * columns;
    case 'PageUp': return -page * columns;
    default: return null;
  }
}

/** The entry a navigation key leads to; `null` for other keys or an empty list. */
export function moveIndex(move: Move): number | null {
  const { key, index, count } = move;
  if (count === 0) return null;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  const step = stepOf(move);
  if (step === null) return null;
  if (index < 0) return step > 0 ? Math.min(count - 1, step - Math.abs(step)) : 0;
  return Math.min(count - 1, Math.max(0, index + step));
}
