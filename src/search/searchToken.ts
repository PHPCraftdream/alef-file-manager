import { carburetorToken } from '@react-carburetor/core';
import { SearchStore } from './SearchStore.ts';

export const searchToken = carburetorToken(() => new SearchStore(), 'search');
