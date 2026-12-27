import { carburetorToken } from '@react-carburetor/core';
import { TreeStore } from './TreeStore.ts';

export const treeToken = carburetorToken(() => new TreeStore(), 'tree');
