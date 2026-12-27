export interface Summary {
  count: number;
  files: number;
  size: number;
}

interface Row {
  path: string;
  kind: string;
  size: number;
}

/** How many listed rows are selected and the bytes of the files among them. */
export function summarize(rows: readonly Row[], selected: { has(path: string): boolean; size: number }): Summary {
  const summary = { count: 0, files: 0, size: 0 };
  if (selected.size === 0) return summary;
  for (const row of rows) {
    if (!selected.has(row.path)) continue;
    summary.count++;
    if (row.kind === 'file') {
      summary.files++;
      summary.size += row.size;
    }
  }
  return summary;
}
