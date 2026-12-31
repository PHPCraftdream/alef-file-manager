import type { Carburetor, ICarburetorToken } from '@react-carburetor/core';
import { folderTokens } from '#src/stores/folder/folderTokens.ts';
import type { FolderState } from '#src/stores/folder/types.ts';
import { resultsToken } from './resultsToken.ts';

/** What every list shows, by the number of its pane: the two folders and what the shown search found. */
export const listTokens: readonly ICarburetorToken<Carburetor<FolderState>>[] = [...folderTokens, resultsToken];
