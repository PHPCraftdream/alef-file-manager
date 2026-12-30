import type { Filters, Parts } from '#src/stores/tabs/types.ts';

/** The filters for lists put together or apart: the halves take that of the whole list, and give back a common one. */
export function refilter({ all, dirs, files }: Filters, from: Parts, to: Parts): Filters {
  if (from === 'mixed' && to !== 'mixed') return all === undefined ? {} : { dirs: all, files: all };
  if (from !== 'mixed' && to === 'mixed') return dirs === undefined || dirs !== files ? {} : { all: dirs };
  return { all, dirs, files };
}
