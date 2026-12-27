/** What is selected in a list; a value that is replaced, never changed. */
export class Selection {
  readonly #selected: ReadonlySet<string>;
  readonly #cursor: string | null;
  readonly #anchor: string | null;

  /** Takes the selected paths, the cursor and the start of a range. */
  constructor(selected: ReadonlySet<string> = new Set(), cursor: string | null = null, anchor = cursor) {
    this.#selected = selected;
    this.#cursor = cursor;
    this.#anchor = anchor;
  }

  /** The selected paths. */
  get selected(): ReadonlySet<string> {
    return this.#selected;
  }

  /** The entry the keyboard is on. */
  get cursor(): string | null {
    return this.#cursor;
  }

  /** Where a range starts. */
  get anchor(): string | null {
    return this.#anchor;
  }
}
