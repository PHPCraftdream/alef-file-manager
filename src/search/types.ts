export type PatternKind = 'text' | 'mask' | 'regex';

/** What is typed about a name or about the content. */
export interface Field {
  text: string;
  kind: PatternKind;
  matchCase: boolean;
}

export type DateField = 'modified' | 'created' | 'accessed';

/** Two days as they are typed; an empty one leaves its end open. */
export interface Days {
  from: string;
  to: string;
}

/** Everything a search is asked with. */
export interface Form {
  root: string;
  name: Field;
  content: Field;
  modified: Days;
  created: Days;
  accessed: Days;
}

/** One search tab: what is asked, how far the walk is and how much it has found. */
export interface Search {
  form: Form;
  status: 'idle' | 'running' | 'done' | 'stopped' | 'failed';
  /** The code of a failure, or the date that cannot be read. */
  error: string;
  /** How many of the hits are out for the list. */
  count: number;
  /** Grows whenever hits are put out. */
  batch: number;
  scanned: number;
  skipped: number;
  truncated: boolean;
}

export interface SearchesState {
  searches: Record<string, Search>;
}
