import { useCallback, useEffect, useRef, useState } from 'react';
import type { Entry } from '../../logic/entries';
import { errorCode, readFolder, watchFolder } from '../../native/files';

export interface Folder {
  /** The folder the entries belong to; it lags behind the wanted one until there is something to show. */
  path: string;
  entries: readonly Entry[];
  status: 'loading' | 'reading' | 'ready' | 'error';
  error: string;
  /** Grows with every update in place: the list keeps its scroll position then. */
  revision: number;
}

const BATCH = 500;
const DEBOUNCE = 250;

export function useFolder(target: string) {
  const [folder, setFolder] = useState<Folder>({ path: '', entries: [], status: 'loading', error: '', revision: 0 });
  const [unwatched, setUnwatched] = useState('');
  const shown = useRef('');
  const reload = useRef<() => void>(() => {});

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running = false;
    let dirty = false;
    let partial = false;

    const publish = (next: Omit<Folder, 'path' | 'revision'>, update: boolean) => {
      shown.current = target;
      partial = next.status === 'reading';
      setFolder(last => ({ ...next, path: target, revision: update ? last.revision + 1 : last.revision }));
    };

    const load = async () => {
      // A new folder appears batch by batch; a shown one is replaced once, when it is whole.
      const fresh = shown.current !== target;
      const entries: Entry[] = [];
      let published = 0;
      let pause = 200;
      try {
        for await (const entry of readFolder(target, signal)) {
          if (signal.aborted) return;
          entries.push(entry);
          if (fresh && entries.length % BATCH === 0 && Date.now() - published >= pause) {
            // Each publication sorts the whole list: rarer and rarer.
            if (published) pause *= 1.5;
            published = Date.now();
            publish({ entries: entries.slice(), status: 'reading', error: '' }, false);
          }
        }
        if (!signal.aborted) publish({ entries, status: 'ready', error: '' }, !fresh);
      } catch (failure) {
        if (!signal.aborted) publish({ entries: [], status: 'error', error: errorCode(failure) }, false);
      }
    };

    const run = async () => {
      if (running) {
        dirty = true;
        return;
      }
      running = true;
      do {
        dirty = false;
        await load();
      } while (dirty && !signal.aborted);
      running = false;
    };
    reload.current = () => void run();

    const changed = () => {
      timer ??= setTimeout(() => {
        timer = undefined;
        void run();
      }, DEBOUNCE);
    };

    void watchFolder(target, signal, changed).catch(failure => {
      // A folder that cannot be read says so itself.
      if (!signal.aborted && errorCode(failure) === 'NOT_AVAILABLE') setUnwatched(target);
    });
    void run();

    return () => {
      controller.abort();
      clearTimeout(timer);
      // A half-read list must not count as shown.
      if (partial) shown.current = '';
    };
  }, [target]);

  const refresh = useCallback(() => reload.current(), []);
  return { folder, watching: unwatched !== target, refresh };
}
