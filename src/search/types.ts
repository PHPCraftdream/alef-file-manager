import type { Entry } from '#src/logic/files/entries/types.ts';
import type { Hits } from './Hits.ts';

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

export interface Hit {
  entry: Entry;
  /** The matching line and its part around the match, when the content was searched. */
  line?: number;
  text?: string;
}

/** One search tab: what is asked, how far the walk is and what it has found. */
export interface Search {
  form: Form;
  status: 'idle' | 'running' | 'done' | 'stopped' | 'failed';
  /** The code of a failure, or the date that cannot be read. */
  error: string;
  hits: Hits;
  scanned: number;
  skipped: number;
  truncated: boolean;
}

export interface SearchesState {
  searches: Record<string, Search>;
}
