import { fs, type TransferOptions } from '@alef-runtime/api/fs';
import type { Operation } from '#src/logic/files/paste/types.ts';

export interface Route {
  operation: Operation;
  from: string;
  to: string;
}

/** Copies or moves one entry; never replaces what is at the target. */
export function transferEntry({ operation, from, to }: Route, options: TransferOptions): Promise<void> {
  return operation === 'cut' ? fs.rename(from, to, options) : fs.copy(from, to, options);
}
