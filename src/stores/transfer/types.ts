import type { Operation } from '#src/logic/files/paste/types.ts';

export interface Transfer {
  operation: Operation;
  name: string;
  index: number;
  total: number;
  percent: number | null;
}

export interface TransferState {
  transfer: Transfer | null;
}

export interface TransferEvents {
  failed: string;
  done: null;
}
