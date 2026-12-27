import { carburetorToken } from '@react-carburetor/core';
import { TabsStore } from './TabsStore.ts';

export const tabsToken = carburetorToken(() => new TabsStore(), 'tabs');
