import type { Hit } from './types.ts';

/**
 * What a search has found so far. The walk appends to one array; each publication is a new view of
 * its first `count` entries, so that thousands of hits are never copied.
 */
export class Hits {
  readonly #all: readonly Hit[];
  readonly count: number;

  /** Takes the array as it is now. */
  constructor(all: readonly Hit[] = []) {
    this.#all = all;
    this.count = all.length;
  }

  /** The hit at the place; nothing past the end. */
  at(index: number): Hit | undefined {
    return index < this.count ? this.#all[index] : undefined;
  }
}
