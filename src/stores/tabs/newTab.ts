import { startHistory } from '#src/logic/nav/history/startHistory.ts';
import { Selection } from '#src/logic/view/selection/Selection.ts';
import type { Look, Tab } from './types.ts';

/** A tab that just opened the folder. */
export function newTab(id: string, path: string, { sort, view }: Look): Tab {
  return { id, history: startHistory(path), selection: new Selection(), sort: { ...sort }, view };
}
