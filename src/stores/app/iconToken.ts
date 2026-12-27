import { carburetorToken } from '@react-carburetor/core';
import { IconStore } from './IconStore.ts';

export const iconToken = carburetorToken(() => new IconStore(), 'icons');
