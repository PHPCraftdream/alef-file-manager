import type { Segment } from '#src/logic/files/groups/types.ts';
import type { Heading, Shape } from './types.ts';

interface Block extends Segment {
  top: number;
  lines: number;
}

/** The last block whose value is not past the asked one. */
function lastUpTo(blocks: readonly Block[], value: number, of: 'first' | 'top'): number {
  let low = 0;
  let high = blocks.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (blocks[middle][of] <= value) low = middle;
    else high = middle - 1;
  }
  return low;
}

/** Where every entry of a list stands: rows of columns, a heading before each period. */
export class Layout {
  readonly #blocks: readonly Block[];
  readonly #shape: Shape;
  /** The height of the whole list. */
  readonly total: number;
  /** How many entries there are. */
  readonly count: number;

  /** Stacks the runs one under another. */
  constructor(segments: readonly Segment[], shape: Shape) {
    let top = 0;
    const blocks: Block[] = [];
    for (const segment of segments) {
      const lines = Math.ceil(segment.count / shape.columns);
      blocks.push({ ...segment, top, lines });
      top += shape.headingHeight + lines * shape.rowHeight;
    }
    this.#blocks = blocks;
    this.#shape = shape;
    this.total = top;
    const last = blocks.at(-1);
    this.count = last ? last.first + last.count : 0;
  }

  /** The number of entries in one row. */
  get columns(): number {
    return this.#shape.columns;
  }

  /** The column the entry stands in. */
  columnOf(index: number): number {
    return (index - this.#of(index).first) % this.columns;
  }

  /** The top of the row of the entry. */
  topOf(index: number): number {
    const block = this.#of(index);
    const line = Math.floor((index - block.first) / this.columns);
    return block.top + this.#shape.headingHeight + line * this.#shape.rowHeight;
  }

  /** What has to be seen to see the entry: its row, and the heading over the first row of a period. */
  spanOf(index: number): { top: number; bottom: number } {
    const row = this.topOf(index);
    const block = this.#of(index);
    const leading = index - block.first < this.columns;
    return { top: leading ? block.top : row, bottom: row + this.#shape.rowHeight };
  }

  /** The first entry of the row at this height. */
  indexAt(offset: number): number {
    if (this.#blocks.length === 0) return 0;
    const block = this.#blocks[lastUpTo(this.#blocks, offset, 'top')];
    const line = Math.floor((offset - block.top - this.#shape.headingHeight) / this.#shape.rowHeight);
    return block.first + Math.min(Math.max(line, 0), Math.max(block.lines - 1, 0)) * this.columns;
  }

  /** The entries `[first, end)` and the headings to draw, with `overscan` rows on both sides. */
  slice(scrollTop: number, height: number, overscan = 6): { first: number; end: number; headings: Heading[] } {
    if (this.count === 0) return { first: 0, end: 0, headings: [] };
    const margin = overscan * this.#shape.rowHeight;
    const top = Math.min(Math.max(0, scrollTop), Math.max(0, this.total - height));
    const first = this.indexAt(Math.max(0, top - margin));
    // The pixel above the lower edge: a row that only begins there is not seen yet.
    const lowest = this.indexAt(top + height + margin - 1);
    const block = this.#of(lowest);
    const end = Math.min(block.first + block.count, lowest + this.columns);
    return { first, end, headings: this.#headings(first, end) };
  }

  /** The entry `lines` rows away, in the same column when the row has it. */
  step(index: number, lines: number): number {
    let at = lastUpTo(this.#blocks, index, 'first');
    const column = this.columnOf(index);
    let line = Math.floor((index - this.#blocks[at].first) / this.columns) + lines;
    while (line >= this.#blocks[at].lines && at < this.#blocks.length - 1) line -= this.#blocks[at++].lines;
    while (line < 0 && at > 0) line += this.#blocks[--at].lines;
    if (line < 0) return 0;
    if (line >= this.#blocks[at].lines) return this.count - 1;
    const block = this.#blocks[at];
    return Math.min(block.first + block.count - 1, block.first + line * this.columns + column);
  }

  /** The run that holds the entry. */
  #of(index: number): Block {
    return this.#blocks[lastUpTo(this.#blocks, index, 'first')];
  }

  /** The headings of the runs that have entries in `[first, end)`. */
  #headings(first: number, end: number): Heading[] {
    const headings: Heading[] = [];
    if (this.#shape.headingHeight === 0) return headings;
    for (let at = lastUpTo(this.#blocks, first, 'first'); at < this.#blocks.length; at++) {
      const block = this.#blocks[at];
      if (block.first >= end) break;
      headings.push({ start: block.start, first: block.first, top: block.top });
    }
    return headings;
  }
}
