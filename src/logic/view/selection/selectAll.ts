import { Selection } from './Selection.ts';

/** Every row selected, the cursor stays. */
export function selectAll(state: Selection, rows: readonly { path: string }[]): Selection {
  const selected = new Set<string>();
  for (const row of rows) selected.add(row.path);
  return new Selection(selected, state.cursor, state.anchor);
}
