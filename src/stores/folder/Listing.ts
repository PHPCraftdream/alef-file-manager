import type { Entry } from '#src/logic/files/entries/types.ts';
import { matcherOf } from '#src/logic/files/filter/matcherOf.ts';
import { passes } from '#src/logic/files/filter/passes.ts';
import { segmentsOf } from '#src/logic/files/groups/segmentsOf.ts';
import type { GroupBy, Segment } from '#src/logic/files/groups/types.ts';
import type { Half } from '#src/logic/view/style/types.ts';
import type { Part } from './types.ts';

/** What a reader of a listing needs. */
export type Listed = Pick<Listing, 'rows' | 'indexOf' | 'by' | 'segments'>;

/** The rows of a folder as listed; a value that is replaced, never changed. */
export class Listing {
  readonly #rows: readonly Entry[];
  readonly #by: GroupBy;
  readonly #half: ((part: Half) => Listing) | null;
  #positions: Map<string, number> | null = null;
  #segments: readonly Segment[] | null = null;
  readonly #parts: Partial<Record<Part, Listing>> = {};
  /** What the last filter left. */
  #matched: { filter: string; listing: Listing } | null = null;

  /** Takes the rows in their order, grouped the given way; `half` arranges a half that has its own order. */
  constructor(rows: readonly Entry[] = [], by: GroupBy = 'none', half: ((part: Half) => Listing) | null = null) {
    this.#rows = rows;
    this.#by = by;
    this.#half = half;
  }

  /** The rows in their order. */
  get rows(): readonly Entry[] {
    return this.#rows;
  }

  /** How the rows are grouped. */
  get by(): GroupBy {
    return this.#by;
  }

  /** The runs of one period. */
  get segments(): readonly Segment[] {
    this.#segments ??= segmentsOf(this.#rows, this.#by);
    return this.#segments;
  }

  /** The folders alone, the rest alone or everything; each is made once. */
  part(part: Part): Listing {
    if (part === 'all') return this;
    this.#parts[part] ??= this.#half?.(part)
      ?? new Listing(this.#rows.filter((row) => (row.kind === 'dir') === (part === 'dirs')), this.#by);
    return this.#parts[part];
  }

  /** The rows the filter lets through; the last answer is kept. */
  matching(filter: string | undefined): Listing {
    const matches = matcherOf(filter);
    if (!matches || filter === undefined) return this;
    if (this.#matched?.filter !== filter) {
      const rows = this.#rows.filter((row) => passes(row, matches));
      this.#matched = { filter, listing: new Listing(rows, this.#by) };
    }
    return this.#matched.listing;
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
