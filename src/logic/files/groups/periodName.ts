import { formatDate } from '#src/logic/view/format/formatDate.ts';
import { periodStart } from './periodStart.ts';
import type { GroupBy } from './types.ts';

/** What the heading of a period says: a key of the words and what goes into them. */
export function periodName(start: number | null, by: GroupBy, now: number): { key: string; values?: object } {
  if (start === null) return { key: 'noDate' };
  const date = new Date(start);
  if (by === 'month') return { key: `month${date.getMonth() + 1}`, values: { year: date.getFullYear() } };
  const current = periodStart(now, by) ?? now;
  if (start === current) return { key: by === 'day' ? 'today' : 'thisWeek' };
  if (start === periodStart(current - 1, by)) return { key: by === 'day' ? 'yesterday' : 'lastWeek' };
  return { key: by === 'day' ? 'dayOf' : 'weekOf', values: { date: formatDate(start).slice(0, 10) } };
}
