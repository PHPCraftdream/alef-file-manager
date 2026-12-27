import { Selection } from './Selection.ts';
import type { SelectMode } from './types.ts';

type Rows = readonly { path: string }[];

/** Adds the target or takes it away. */
function toggled(state: Selection, target: string): Selection {
  const selected = new Set(state.selected);
  if (!selected.delete(target)) selected.add(target);
  return new Selection(selected, target);
}

/** Everything from the anchor to the row. */
function ranged(state: Selection, rows: Rows, index: number, keep: boolean): Selection {
  const start = state.anchor ?? state.cursor;
  let from = index;
  for (let at = 0; at < rows.length; at++) {
    if (rows[at].path === start) from = at;
  }
  const selected = new Set(keep ? state.selected : []);
  for (let at = Math.min(from, index); at <= Math.max(from, index); at++) selected.add(rows[at].path);
  return new Selection(selected, rows[index].path, rows[from].path);
}

/** The selection after the row is picked in the given way. */
export function select(state: Selection, rows: Rows, index: number, mode: SelectMode): Selection {
  const target = rows[index]?.path;
  if (target === undefined) return state;
  if (mode === 'cursor') return new Selection(state.selected, target, state.anchor);
  if (mode === 'single') return new Selection(new Set([target]), target);
  if (mode === 'toggle') return toggled(state, target);
  return ranged(state, rows, index, mode === 'range-add');
}
