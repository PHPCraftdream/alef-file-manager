const WRITTEN = /^(?:(\d{4})-(\d{1,2})-(\d{1,2})|(\d{1,2})\.(\d{1,2})\.(\d{4}))$/;

/**
 * The first or the last millisecond of a typed day, local time: `2026-03-09` or `9.03.2026`.
 * `undefined` for nothing typed, `null` for what is not a day.
 */
export function parseDay(text: string, end: boolean): number | null | undefined {
  const typed = text.trim();
  if (!typed) return undefined;
  const parts = WRITTEN.exec(typed);
  if (!parts) return null;
  const year = Number(parts[1] ?? parts[6]);
  const month = Number(parts[2] ?? parts[5]);
  const day = Number(parts[3] ?? parts[4]);
  const date = new Date(year, month - 1, day);
  if (date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return end ? new Date(year, month - 1, day + 1).getTime() - 1 : date.getTime();
}
