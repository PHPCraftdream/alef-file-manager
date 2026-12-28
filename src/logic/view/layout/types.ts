export interface Shape {
  /** Entries in one row. */
  columns: number;
  rowHeight: number;
  /** The height of the heading of a period; `0` for a list without headings. */
  headingHeight: number;
}

/** A heading to draw. */
export interface Heading {
  start: number | null;
  /** The first row under it. */
  first: number;
  top: number;
}
