import { carburetorToken } from '@react-carburetor/core';
import { FolderStore } from './FolderStore.ts';

/** The folders on screen, one for every pane of a tab. */
export const folderTokens = [
  carburetorToken(() => new FolderStore(), 'left-folder'),
  carburetorToken(() => new FolderStore(), 'right-folder'),
];
