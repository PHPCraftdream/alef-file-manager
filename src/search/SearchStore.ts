import { fs } from '@alef-runtime/api';
import { Carburetor } from '@react-carburetor/core';
import { errorCode } from '#src/native/desktop/errorCode.ts';
import { Hits } from './Hits.ts';
import { queryOf } from './queryOf.ts';
import type { Form, Hit, Search, SearchesState } from './types.ts';

/** A form nothing is typed into yet. */
function empty(root: string): Search {
  const field = { text: '', kind: 'text' as const, matchCase: false };
  const days = { from: '', to: '' };
  const form = { root, name: field, content: field, modified: days, created: days, accessed: days };
  return { form, status: 'idle', error: '', hits: new Hits(), scanned: 0, skipped: 0, truncated: false };
}

/** Puts in a tab that has none yet. */
function add(draft: SearchesState, id: string, root: string): void {
  draft.searches[id] = empty(root);
}

/** Takes what is typed. */
function type(draft: SearchesState, id: string, change: Partial<Form>): void {
  Object.assign(draft.searches[id].form, change);
}

/** Tells how a search goes. */
function tell(draft: SearchesState, id: string, news: Partial<Search>): void {
  if (draft.searches[id]) Object.assign(draft.searches[id], news);
}

/** Forgets the tabs that are closed. */
function drop(draft: SearchesState, ids: readonly string[]): void {
  for (const id of ids) delete draft.searches[id];
}

/** The order of the hits of a finished search: by the path. */
function byPath(one: Hit, other: Hit): number {
  return one.entry.path.localeCompare(other.entry.path);
}

/** The searches of the search tabs; each walks on while its tab is open. */
export class SearchStore extends Carburetor<SearchesState> {
  readonly #runs = new Map<string, AbortController>();

  /** Starts with no search. */
  constructor() {
    super({ searches: {} });
  }

  /** Makes the form of a tab that has just opened. */
  open(id: string, root: string): void {
    if (!this.data.searches[id]) this.update(add, id, root);
  }

  /** Takes what is typed into the form. */
  edit(id: string, change: Partial<Form>): void {
    if (this.data.searches[id]) this.update(type, id, change);
  }

  /** Searches anew with the form of the tab; `hidden` asks for hidden entries as well. */
  async run(id: string, hidden: boolean): Promise<void> {
    const search = this.data.searches[id];
    if (!search) return;
    this.#runs.get(id)?.abort();
    const query = queryOf(search.form as Form, hidden);
    const found: Hit[] = [];
    const fresh = { hits: new Hits(), scanned: 0, skipped: 0, truncated: false };
    if ('bad' in query) {
      this.update(tell, id, { ...fresh, status: 'failed', error: query.bad });
      return;
    }
    const controller = new AbortController();
    this.#runs.set(id, controller);
    this.update(tell, id, { ...fresh, status: 'running', error: '' });
    try {
      for await (const frame of fs.search(search.form.root, { ...query.options, signal: controller.signal })) {
        if (controller.signal.aborted) return;
        for (const hit of frame.hits) found.push(hit);
        const { scanned, skipped, truncated } = frame;
        this.update(tell, id, { hits: new Hits(found), scanned, skipped, truncated });
      }
      if (controller.signal.aborted) return;
      this.update(tell, id, { hits: new Hits(found.toSorted(byPath)), status: 'done' });
    } catch (failure) {
      if (!controller.signal.aborted) this.update(tell, id, { status: 'failed', error: errorCode(failure) });
    }
  }

  /** Ends the walk; what is found stays. */
  stop(id: string): void {
    this.#runs.get(id)?.abort();
    this.update(tell, id, { status: 'stopped' });
  }

  /** Ends and forgets the searches of the tabs that are not among the open ones. */
  retain(open: readonly string[]): void {
    const gone = Object.keys(this.data.searches).filter((id) => !open.includes(id));
    if (gone.length === 0) return;
    for (const id of gone) {
      this.#runs.get(id)?.abort();
      this.#runs.delete(id);
    }
    this.update(drop, gone);
  }

  /** Ends every walk. */
  protected didDispose(): void {
    for (const controller of this.#runs.values()) controller.abort();
  }
}
