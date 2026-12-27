import { carburetorToken } from '@react-carburetor/core';
import { FolderStore } from './FolderStore.ts';

export const folderToken = carburetorToken(() => new FolderStore(), 'folder');
