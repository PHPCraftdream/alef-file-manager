export interface Selection {
  selected: ReadonlySet<string>;
  cursor: string | null;
  anchor: string | null;
}

export type SelectMode = 'single' | 'toggle' | 'range' | 'range-add' | 'cursor';

export const emptySelection: Selection = { selected: new Set(), cursor: null, anchor: null };

export function modeOf(keys: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean }): SelectMode {
  const control = keys.ctrlKey || keys.metaKey;
  if (keys.shiftKey) return control ? 'range-add' : 'range';
  return control ? 'toggle' : 'single';
}

export function select(state: Selection, rows: readonly { path: string }[], index: number, mode: SelectMode): Selection {
  const target = rows[index]?.path;
  if (target === undefined) return state;
  if (mode === 'cursor') return { ...state, cursor: target };
  if (mode === 'single') return { selected: new Set([target]), cursor: target, anchor: target };
  if (mode === 'toggle') {
    const selected = new Set(state.selected);
    if (!selected.delete(target)) selected.add(target);
    return { selected, cursor: target, anchor: target };
  }
  const found = rows.findIndex(row => row.path === (state.anchor ?? state.cursor));
  const from = found < 0 ? index : found;
  const selected = new Set(mode === 'range-add' ? state.selected : []);
  for (let at = Math.min(from, index); at <= Math.max(from, index); at++) selected.add(rows[at].path);
  return { selected, cursor: target, anchor: rows[from].path };
}

export function selectAll(state: Selection, rows: readonly { path: string }[]): Selection {
  return { ...state, selected: new Set(rows.map(row => row.path)) };
}

/** The row a navigation key leads to; `null` for other keys or an empty list. */
export function moveIndex(key: string, index: number, count: number, page: number): number | null {
  if (count === 0) return null;
  const clamp = (value: number) => Math.min(count - 1, Math.max(0, value));
  switch (key) {
    case 'ArrowDown': return index < 0 ? 0 : clamp(index + 1);
    case 'ArrowUp': return index < 0 ? 0 : clamp(index - 1);
    case 'PageDown': return clamp(Math.max(index, 0) + page);
    case 'PageUp': return clamp(index - page);
    case 'Home': return 0;
    case 'End': return count - 1;
    default: return null;
  }
}

/** The next name starting with `typed`; one repeated letter cycles through its names. */
export function typeAhead(rows: readonly { name: string }[], from: number, typed: string): number | null {
  const lower = typed.toLowerCase();
  const repeated = [...lower].every(char => char === lower[0]);
  const prefix = repeated ? lower[0] : lower;
  const start = from < 0 ? 0 : from + (repeated ? 1 : 0);
  for (let step = 0; step < rows.length; step++) {
    const at = (start + step) % rows.length;
    if (rows[at].name.toLowerCase().startsWith(prefix)) return at;
  }
  return null;
}
