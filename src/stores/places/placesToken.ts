import { carburetorToken } from '@react-carburetor/core';
import { PlacesStore } from './PlacesStore.ts';

export const placesToken = carburetorToken(() => new PlacesStore(), 'places');
