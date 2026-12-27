import { isWithin } from './isWithin.ts';

/** Whether two spellings name one path. */
export function isSamePath(a: string, b: string): boolean {
  return isWithin(a, b) && isWithin(b, a);
}
