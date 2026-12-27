import { useCallback, useEffect, useRef, useState } from 'react';
import { knownPlaces, listVolumes, watchVolumes, type KnownPlace, type Volume } from '../../native/files';

export function usePlaces(onUnmount: (root: string) => void) {
  const [places, setPlaces] = useState<KnownPlace[]>([]);
  const [volumes, setVolumes] = useState<Volume[]>([]);
  const unmounted = useRef(onUnmount);
  const reload = useRef<() => void>(() => {});

  useEffect(() => { unmounted.current = onUnmount; }, [onUnmount]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let generation = 0;
    const load = () => {
      const mine = ++generation;
      // Without the right to read anything there are no disks to show.
      void listVolumes(signal)
        .then(list => { if (mine === generation && !signal.aborted) setVolumes(list); })
        .catch(() => {});
    };
    reload.current = load;
    void knownPlaces().then(found => { if (!signal.aborted) setPlaces(found); });
    load();
    void watchVolumes(signal, (type, root) => {
      load();
      if (type === 'unmount') unmounted.current(root);
    }).catch(() => {});
    return () => controller.abort();
  }, []);

  const refreshVolumes = useCallback(() => reload.current(), []);
  return { places, volumes, refreshVolumes };
}
