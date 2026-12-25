const UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];

/** Binary units, one decimal below 100. */
export function formatSize(bytes: number): string {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  const text = unit === 0 || value >= 100 ? String(Math.round(value)) : value.toFixed(1);
  return `${text} ${UNITS[unit]}`;
}

/** Local `YYYY-MM-DD HH:MM`; empty when the time is unknown. */
export function formatDate(millis: number | undefined): string {
  if (millis === undefined) return '';
  const date = new Date(millis);
  if (Number.isNaN(date.getTime())) return '';
  const two = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())} ${two(date.getHours())}:${two(date.getMinutes())}`;
}

/** How many listed rows are selected and the bytes of the files among them. */
export function summarize(rows: readonly { path: string; kind: string; size: number }[], selected: ReadonlySet<string>) {
  let count = 0;
  let size = 0;
  let files = 0;
  if (selected.size > 0) {
    for (const row of rows) {
      if (!selected.has(row.path)) continue;
      count++;
      if (row.kind === 'file') {
        files++;
        size += row.size;
      }
    }
  }
  return { count, files, size };
}
