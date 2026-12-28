import type { Entry } from '#src/logic/files/entries/types.ts';
import { periodStart } from './periodStart.ts';
import type { GroupBy, Segment } from './types.ts';

/** The runs of one period in grouped rows; an ungrouped list is a single run. */
export function segmentsOf(rows: readonly Entry[], by: GroupBy): Segment[] {
  if (by === 'none') return [{ start: null, first: 0, count: rows.length }];
  const segments: Segment[] = [];
  for (let at = 0; at < rows.length; at++) {
    const start = periodStart(rows[at].modified, by);
    const last = segments.at(-1);
    if (last && last.start === start) last.count++;
    else segments.push({ start, first: at, count: 1 });
  }
  return segments;
}
