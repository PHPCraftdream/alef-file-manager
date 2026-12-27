import { carburetorToken } from '@react-carburetor/core';
import { TransferStore } from './TransferStore.ts';

export const transferToken = carburetorToken(() => new TransferStore(), 'transfer');
