/** The smallest scroll that shows the span whole. */
export function revealScroll({ top, bottom }: { top: number; bottom: number }, scrollTop: number, height: number) {
  if (top < scrollTop) return top;
  return bottom > scrollTop + height ? bottom - height : scrollTop;
}
