/** Starts a timer; the returned function stops it. */
export type Later = (millis: number, run: () => void) => () => void;

/** Lets work through at once, and then not more often than once in a pause; the last call is never lost. */
export class Pacer {
  readonly #later: Later;
  readonly #pause: number;
  readonly #work: () => void;
  #cancel: (() => void) | null = null;
  #due = false;

  /** Takes the timer, the pause in milliseconds and the work. */
  constructor(later: Later, pause: number, work: () => void) {
    this.#later = later;
    this.#pause = pause;
    this.#work = work;
  }

  /** Asks for the work: now, or when the pause is over. */
  ask(): void {
    if (this.#cancel) this.#due = true;
    else this.#run();
  }

  /** Drops what waits. */
  end(): void {
    this.#cancel?.();
    this.#cancel = null;
    this.#due = false;
  }

  /** Works and begins a pause. */
  #run(): void {
    this.#due = false;
    this.#cancel = this.#later(this.#pause, this.#elapsed.bind(this));
    this.#work();
  }

  /** The pause is over. */
  #elapsed(): void {
    this.#cancel = null;
    if (this.#due) this.#run();
  }
}
