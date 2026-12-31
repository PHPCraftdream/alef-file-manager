import type { IconLoaderOptions } from './types.ts';

/** Cached icons, a few requests at a time; only what somebody still waits for is asked. */
export class IconLoader {
  #options: IconLoaderOptions;
  #cache = new Map<string, string | null>();
  #wanted = new Map<string, Set<() => void>>();
  #active = new Set<string>();
  #paused = false;

  /** Takes the way icons are fetched. */
  constructor(options: IconLoaderOptions) {
    this.#options = options;
  }

  /** The data URL, `null` when there is no icon, `undefined` while unknown. */
  get(key: string): string | null | undefined {
    return this.#cache.get(key);
  }

  /**
   * Calls `ready` once the icon is cached, at once when it is: it may have come after the wish for it was
   * withdrawn, so nobody was told. Returns the withdrawal of the wish.
   */
  want(key: string, ready: () => void): () => void {
    if (this.#cache.has(key)) {
      ready();
      return noWish;
    }
    let listeners = this.#wanted.get(key);
    if (!listeners) this.#wanted.set(key, (listeners = new Set()));
    listeners.add(ready);
    this.#pump();
    return this.#withdraw.bind(this, key, listeners, ready);
  }

  /** Forgets one waiting listener. */
  #withdraw(key: string, listeners: Set<() => void>, ready: () => void): void {
    listeners.delete(ready);
    if (listeners.size === 0 && this.#wanted.get(key) === listeners) this.#wanted.delete(key);
  }

  /** Starts requests while there is room for them. */
  #pump(): void {
    if (this.#paused) return;
    for (const key of this.#wanted.keys()) {
      if (this.#active.size >= (this.#options.concurrency ?? 3)) return;
      if (!this.#active.has(key)) void this.#load(key);
    }
  }

  /** One request; a busy system pauses the queue. */
  async #load(key: string): Promise<void> {
    this.#active.add(key);
    try {
      this.#settle(key, await this.#options.fetch(key));
    } catch (error) {
      if (!this.#options.isBusy(error)) this.#settle(key, null);
      else this.#pause();
    } finally {
      this.#active.delete(key);
      this.#pump();
    }
  }

  /** Waits before asking again. */
  #pause(): void {
    if (this.#paused) return;
    this.#paused = true;
    this.#options.delay(this.#resume.bind(this), 250);
  }

  /** Ends the pause. */
  #resume(): void {
    this.#paused = false;
    this.#pump();
  }

  /** Caches the answer and tells who waits for it. */
  #settle(key: string, url: string | null): void {
    this.#cache.set(key, url);
    const listeners = this.#wanted.get(key);
    this.#wanted.delete(key);
    for (const ready of listeners ?? []) ready();
  }
}

/** The withdrawal of a wish that needed none. */
function noWish(): void {}
