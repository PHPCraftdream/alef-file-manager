import type { Entry } from '#src/logic/files/entries/types.ts';
import { segmentsOf } from '#src/logic/files/groups/segmentsOf.ts';
import type { GroupBy, Segment } from '#src/logic/files/groups/types.ts';
import type { Part } from './types.ts';

/** What a reader of a listing needs. */
export type Listed = Pick<Listing, 'rows' | 'indexOf' | 'by' | 'segments'>;

/** The rows of a folder as listed; a value that is replaced, never changed. */
export class Listing {
  readonly #rows: readonly Entry[];
  readonly #by: GroupBy;
  #positions: Map<string, number> | null = null;
  #segments: readonly Segment[] | null = null;
  readonly #parts: Partial<Record<Part, Listing>> = {};

  /** Takes the rows in their order, grouped the given way. */
  constructor(rows: readonly Entry[] = [], by: GroupBy = 'none') {
    this.#rows = rows;
    this.#by = by;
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
    const folders = part === 'dirs';
    this.#parts[part] ??= new Listing(this.#rows.filter((row) => (row.kind === 'dir') === folders), this.#by);
    return this.#parts[part];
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
