import { useCallback, useEffect, useRef, useState } from 'react';
import { paste } from '../../logic/paste';
import { errorCode, isFolder, readClipboardFiles, transferEntry, writeClipboardFiles } from '../../native/files';

export interface Transfer {
  operation: 'copy' | 'cut';
  name: string;
  index: number;
  total: number;
  percent: number | null;
}

export function useClipboard(onDone: () => void, onFailure: (code: string) => void) {
  const [transfer, setTransfer] = useState<Transfer | null>(null);
  const running = useRef<AbortController | null>(null);
  useEffect(() => () => running.current?.abort(), []);

  const put = (paths: string[], operation: 'copy' | 'cut') => {
    if (paths.length) void writeClipboardFiles(paths, operation).catch(failure => onFailure(errorCode(failure)));
  };

  // One paste at a time.
  const pasteInto = async (folder: string) => {
    if (running.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    running.current = controller;
    try {
      const { paths, operation } = await readClipboardFiles(signal);
      let index = 0;
      let name = '';
      const show = (percent: number | null) => setTransfer({ operation, name, index, total: paths.length, percent });
      await paste(paths, operation, folder, {
        isFolder,
        started: (at, entry) => {
          index = at;
          name = entry;
          show(null);
        },
        transfer: (from, to) => transferEntry(operation, from, to, {
          signal,
          onProgress: ({ bytes, totalBytes }) => show(totalBytes > 0 ? Math.floor((bytes / totalBytes) * 100) : null),
        }),
      }, signal);
    } catch (failure) {
      if (!signal.aborted) onFailure(errorCode(failure));
    } finally {
      running.current = null;
      setTransfer(null);
      onDone();
    }
  };

  const cancel = useCallback(() => running.current?.abort(), []);
  return { transfer, put, pasteInto, cancel };
}
