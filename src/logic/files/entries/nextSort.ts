import type { Sort, SortColumn } from './types.ts';

/** The sort a click on a column asks for: the same column turns around. */
export function nextSort(sort: Sort, column: SortColumn): Sort {
  return { column, descending: sort.column === column && !sort.descending };
}
