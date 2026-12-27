/** The next name starting with `typed`; one repeated letter cycles through its names. */
export function typeAhead(rows: readonly { name: string }[], from: number, typed: string): number | null {
  const lower = typed.toLowerCase();
  const repeated = lower === lower.charAt(0).repeat(lower.length);
  const prefix = repeated ? lower[0] : lower;
  const start = from < 0 ? 0 : from + (repeated ? 1 : 0);
  for (let step = 0; step < rows.length; step++) {
    const at = (start + step) % rows.length;
    if (rows[at].name.toLowerCase().startsWith(prefix)) return at;
  }
  return null;
}
