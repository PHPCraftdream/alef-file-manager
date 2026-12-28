import type { GroupBy } from './types.ts';

/** The local start of the day, the week (from Monday) or the month of a time; `null` when there is none. */
export function periodStart(modified: number | undefined, by: GroupBy): number | null {
  if (by === 'none' || modified === undefined) return null;
  const date = new Date(modified);
  if (Number.isNaN(date.getTime())) return null;
  const monday = date.getDate() - ((date.getDay() + 6) % 7);
  const day = by === 'month' ? 1 : by === 'week' ? monday : date.getDate();
  return new Date(date.getFullYear(), date.getMonth(), day).getTime();
}
