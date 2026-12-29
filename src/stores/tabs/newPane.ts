import { startHistory } from '#src/logic/nav/history/startHistory.ts';
import { Selection } from '#src/logic/view/selection/Selection.ts';
import { copyHalves } from '#src/logic/view/style/copyHalves.ts';
import { copyStyle } from '#src/logic/view/style/copyStyle.ts';
import type { Look, Pane } from './types.ts';

/** A list that just opened the folder. */
export function newPane(path: string, look: Look): Pane {
  return {
    ...copyStyle(look), halves: copyHalves(look.halves), parts: look.parts,
    history: startHistory(path), selection: new Selection(), half: 'dirs',
  };
}
