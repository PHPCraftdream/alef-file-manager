import { startHistory } from '#src/logic/nav/history/startHistory.ts';
import { Selection } from '#src/logic/view/selection/Selection.ts';
import type { Look, Pane } from './types.ts';

/** A list that just opened the folder. */
export function newPane(path: string, { sort, view, group, parts }: Look): Pane {
  const history = startHistory(path);
  return { history, selection: new Selection(), sort: { ...sort }, view, group, parts };
}
