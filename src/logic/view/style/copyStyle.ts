import type { Style } from './types.ts';

/** A copy of one style that shares nothing with it. */
export function copyStyle({ sort, view, group }: Style): Style {
  const { column, descending } = sort;
  return { sort: { column, descending }, view, group };
}
