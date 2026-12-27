import { newPane } from './newPane.ts';
import type { Look, Tab } from './types.ts';

/** A tab that just opened the folder. */
export function newTab(id: string, path: string, style: Look): Tab {
  return { id, panes: [newPane(path, style)], focus: 0 };
}
