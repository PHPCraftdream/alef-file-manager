import { fs } from '@alef-runtime/api';
import { Carburetor } from '@react-carburetor/core';
import type { Entry } from '#src/logic/files/entries/types.ts';
import { errorCode } from '#src/native/desktop/errorCode.ts';
import { queryOf } from './queryOf.ts';
import { Pacer } from './results/Pacer.ts';
import type { Form, Search, SearchesState } from './types.ts';

/** The list of results changes at most once in so many milliseconds. */
const PAUSE = 2000;

/** One walk. */
interface Run {
  controller: AbortController;
  /** The walk appends to it; the list takes it part by part. */
  found: Entry[];
  pacer: Pacer;
}

/** A form nothing is typed into yet. */
function empty(root: string): Search {
  const field = { text: '', kind: 'text' as const, matchCase: false };
  const days = { from: '', to: '' };
  const form = { root, name: field, content: field, modified: days, created: days, accessed: days };
  return { form, status: 'idle', error: '', count: 0, batch: 0, scanned: 0, skipped: 0, truncated: false };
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

/** Puts out the first `count` hits. */
function publish(draft: SearchesState, id: string, count: number): void {
  const search = draft.searches[id];
  if (!search) return;
  search.count = count;
  search.batch += 1;
}

/** The searches of the search tabs; each walks on while its tab is open. */
export class SearchStore extends Carburetor<SearchesState> {
  readonly #runs = new Map<string, Run>();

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

  /** What the list of the tab may show now. */
  found(id: string): readonly Entry[] {
    return this.#runs.get(id)?.found.slice(0, this.data.searches[id]?.count) ?? [];
  }

  /** Searches anew with the form of the tab; `hidden` asks for hidden entries as well. */
  async run(id: string, hidden: boolean): Promise<void> {
    const search = this.data.searches[id];
    if (!search) return;
    this.#end(id);
    const query = queryOf(search.form as Form, hidden);
    const found: Entry[] = [];
    const controller = new AbortController();
    const pacer = new Pacer(this.after.bind(this), PAUSE, this.#publish.bind(this, id));
    this.#runs.set(id, { controller, found, pacer });
    this.update(tell, id, { scanned: 0, skipped: 0, truncated: false, error: '', status: 'running' });
    this.#publish(id);
    if ('bad' in query) {
      this.update(tell, id, { status: 'failed', error: query.bad });
      return;
    }
    const { signal } = controller;
    try {
      for await (const { hits, ...progress } of fs.search(search.form.root, { ...query.options, signal })) {
        if (signal.aborted) return;
        for (const { entry, line, text } of hits) found.push({ ...entry, found: { line, text } });
        this.update(tell, id, progress);
        if (hits.length > 0) pacer.ask();
      }
      if (!signal.aborted) this.#finish(id, { status: 'done' });
    } catch (failure) {
      if (!signal.aborted) this.#finish(id, { status: 'failed', error: errorCode(failure) });
    }
  }

  /** Ends the walk; what is found stays. */
  stop(id: string): void {
    this.#end(id);
    this.#finish(id, { status: 'stopped' });
  }

  /** Puts out for the list everything found so far. */
  #publish(id: string): void {
    this.update(publish, id, this.#runs.get(id)?.found.length ?? 0);
  }

  /** Says how the walk ended, with all it found. */
  #finish(id: string, news: Partial<Search>): void {
    this.#runs.get(id)?.pacer.end();
    this.#publish(id);
    this.update(tell, id, news);
  }

  /** Stops the walk of the tab. */
  #end(id: string): void {
    const run = this.#runs.get(id);
    run?.controller.abort();
    run?.pacer.end();
  }

  /** Ends and forgets the searches of the tabs that are not among the open ones. */
  retain(open: readonly string[]): void {
    const gone = Object.keys(this.data.searches).filter((id) => !open.includes(id));
    if (gone.length === 0) return;
    for (const id of gone) {
      this.#end(id);
      this.#runs.delete(id);
    }
    this.update(drop, gone);
  }

  /** Ends every walk. */
  protected didDispose(): void {
    for (const id of this.#runs.keys()) this.#end(id);
  }
}
