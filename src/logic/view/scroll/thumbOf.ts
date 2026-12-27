/** The shortest thumb that can still be grabbed. */
const SHORTEST = 32;

/**
 * The thumb of a bar `view` pixels tall over a content of `total` pixels scrolled to `top`; `null` when
 * everything is seen. `ratio` is how far the content moves for one pixel of the thumb.
 */
export function thumbOf(
  top: number,
  view: number,
  total: number,
): { size: number; offset: number; ratio: number } | null {
  const hidden = total - view;
  if (view <= 0 || hidden <= 1) return null;
  const size = Math.min(view, Math.max(SHORTEST, Math.round((view * view) / total)));
  const travel = view - size;
  const offset = Math.round((Math.min(Math.max(top, 0), hidden) / hidden) * travel);
  return { size, offset, ratio: travel > 0 ? hidden / travel : 0 };
}
