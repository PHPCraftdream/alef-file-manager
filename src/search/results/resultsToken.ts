import { carburetorToken } from '@react-carburetor/core';
import { ResultsStore } from './ResultsStore.ts';

export const resultsToken = carburetorToken(() => new ResultsStore(), 'results');
