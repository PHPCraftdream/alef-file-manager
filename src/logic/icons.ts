import { extensionOf, type Entry } from './entries.ts';

export type IconTarget = { extension: string } | { kind: 'folder' | 'file' | 'drive' };

/** One icon per kind or extension. */
export function iconKey(entry: Pick<Entry, 'kind' | 'name'>): string {
  if (entry.kind === 'dir') return 'folder';
  const extension = entry.kind === 'file' ? extensionOf(entry.name) : '';
  return /^[a-z0-9_+-]{1,64}$/.test(extension) ? `.${extension}` : 'file';
}

export function iconTarget(key: string): IconTarget {
  if (key.startsWith('.')) return { extension: key.slice(1) };
  return { kind: key as 'folder' | 'file' | 'drive' };
}

export function pngUrl(png: Uint8Array): string {
  let binary = '';
  for (let at = 0; at < png.length; at += 0x8000) binary += String.fromCharCode(...png.subarray(at, at + 0x8000));
  return `data:image/png;base64,${btoa(binary)}`;
}

export interface IconLoaderOptions {
  fetch: (key: string) => Promise<string>;
  isBusy: (error: unknown) => boolean;
  delay: (run: () => void, millis: number) => void;
  concurrency?: number;
}

/** Cached icons, a few requests at a time; only what somebody still waits for is asked. */
export class IconLoader {
  #options: IconLoaderOptions;
  #cache = new Map<string, string | null>();
  #wanted = new Map<string, Set<() => void>>();
  #active = new Set<string>();
  #paused = false;

  constructor(options: IconLoaderOptions) {
    this.#options = options;
  }

  /** The data URL, `null` when there is no icon, `undefined` while unknown. */
  get(key: string): string | null | undefined {
    return this.#cache.get(key);
  }

  /** Calls `ready` once the icon is cached; returns the withdrawal of the wish. */
  want(key: string, ready: () => void): () => void {
    if (this.#cache.has(key)) return () => {};
    let listeners = this.#wanted.get(key);
    if (!listeners) this.#wanted.set(key, listeners = new Set());
    listeners.add(ready);
    this.#pump();
    return () => {
      listeners.delete(ready);
      if (listeners.size === 0 && this.#wanted.get(key) === listeners) this.#wanted.delete(key);
    };
  }

  #pump(): void {
    if (this.#paused) return;
    for (const key of this.#wanted.keys()) {
      if (this.#active.size >= (this.#options.concurrency ?? 3)) return;
      if (!this.#active.has(key)) void this.#load(key);
    }
  }

  async #load(key: string): Promise<void> {
    this.#active.add(key);
    try {
      this.#settle(key, await this.#options.fetch(key));
    } catch (error) {
      if (!this.#options.isBusy(error)) this.#settle(key, null);
      else if (!this.#paused) {
        this.#paused = true;
        this.#options.delay(() => { this.#paused = false; this.#pump(); }, 250);
      }
    } finally {
      this.#active.delete(key);
      this.#pump();
    }
  }

  #settle(key: string, url: string | null): void {
    this.#cache.set(key, url);
    const listeners = this.#wanted.get(key);
    this.#wanted.delete(key);
    for (const ready of listeners ?? []) ready();
  }
}
