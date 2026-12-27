import type { Entry } from '#src/logic/files/entries/types.ts';

/** What a reader of a listing needs. */
export type Listed = Pick<Listing, 'rows' | 'indexOf'>;

/** The rows of a folder as listed; a value that is replaced, never changed. */
export class Listing {
  readonly #rows: readonly Entry[];
  #positions: Map<string, number> | null = null;

  /** Takes the rows in their order. */
  constructor(rows: readonly Entry[] = []) {
    this.#rows = rows;
  }

  /** The rows in their order. */
  get rows(): readonly Entry[] {
    return this.#rows;
  }

  /** The row of the path, `-1` when it is not listed. */
  indexOf(path: string | null): number {
    if (path === null) return -1;
    if (!this.#positions) {
      this.#positions = new Map();
      for (let at = 0; at < this.#rows.length; at++) this.#positions.set(this.#rows[at].path, at);
    }
    return this.#positions.get(path) ?? -1;
  }
}
