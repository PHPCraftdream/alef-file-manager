import { copyStyle } from './copyStyle.ts';
import type { Halves } from './types.ts';

/** A copy of the styles of the halves. */
export function copyHalves(halves: Halves | null): Halves | null {
  return halves && { dirs: copyStyle(halves.dirs), files: copyStyle(halves.files) };
}
