import { Carburetor } from '@react-carburetor/core';
import { IconLoader } from '#src/logic/files/icons/IconLoader.ts';
import { iconTarget } from '#src/logic/files/icons/iconTarget.ts';
import { pngUrl } from '#src/logic/files/icons/pngUrl.ts';
import { errorCode } from '#src/native/desktop/errorCode.ts';
import { fileIcon } from '#src/native/desktop/fileIcon.ts';

export interface IconState {
  /** The data URL under `size|key`; empty when there is no icon. */
  urls: Record<string, string>;
}

/** Keeps an icon that arrived. */
function keep(draft: IconState, key: string, url: string): void {
  draft.urls[key] = url;
}

/** Asks the system for one icon. */
async function fetchIcon(key: string): Promise<string> {
  const [size, name] = key.split('|');
  return pngUrl(await fileIcon(iconTarget(name), size === '64' ? 64 : 32));
}

/** Whether the system asks to come back later. */
function isBusy(error: unknown): boolean {
  return errorCode(error) === 'BUSY';
}

/** The system icons, fetched once per kind and size. */
export class IconStore extends Carburetor<IconState> {
  readonly #loader = new IconLoader({ fetch: fetchIcon, isBusy, delay: this.#later.bind(this) });

  /** Starts without icons. */
  constructor() {
    super({ urls: {} });
  }

  /** Asks for an icon; returns the withdrawal of the wish. */
  want(key: string): () => void {
    return this.#loader.want(key, this.#arrived.bind(this, key));
  }

  /** The loader has the icon. */
  #arrived(key: string): void {
    if (this.data.urls[key] !== undefined) return;
    this.update(keep, key, this.#loader.get(key) ?? '');
  }

  /** A timer that ends with the store. */
  #later(run: () => void, millis: number): void {
    this.after(millis, run);
  }
}
