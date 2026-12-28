export type GroupBy = 'none' | 'day' | 'week' | 'month';

/** A run of neighbouring rows of one period. */
export interface Segment {
  /** The start of the period; `null` for rows without a date and for an ungrouped list. */
  start: number | null;
  /** The row the run begins with. */
  first: number;
  count: number;
}
