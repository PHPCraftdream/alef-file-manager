import { fs } from '@alef-runtime/api/fs';
import type { Volume } from '@alef-runtime/api/types';

/** The disks of the system. */
export function listVolumes(signal: AbortSignal): Promise<Volume[]> {
  return fs.volumes({ signal });
}
