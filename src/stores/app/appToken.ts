import { carburetorToken } from '@react-carburetor/core';
import { AppStore } from './AppStore.ts';

export const appToken = carburetorToken(() => new AppStore(), 'app');
