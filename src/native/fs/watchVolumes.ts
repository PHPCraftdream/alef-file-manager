import { fs } from '@alef-runtime/api/fs';

/** Calls `changed` whenever a disk comes or goes. */
export async function watchVolumes(signal: AbortSignal, changed: (type: string, root: string) => void): Promise<void> {
  for await (const event of fs.watchVolumes({ signal })) {
    if (signal.aborted) return;
    changed(event.type, event.volume.root);
  }
}
