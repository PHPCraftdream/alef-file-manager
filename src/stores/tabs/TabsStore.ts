import { Carburetor, bind } from '@react-carburetor/core';
import { nextSort } from '#src/logic/files/entries/nextSort.ts';
import type { Sort, SortColumn } from '#src/logic/files/entries/types.ts';
import { parentOf } from '#src/logic/files/paths/parentOf.ts';
import { goBack } from '#src/logic/nav/history/goBack.ts';
import { goForward } from '#src/logic/nav/history/goForward.ts';
import { visit } from '#src/logic/nav/history/visit.ts';
import type { History } from '#src/logic/nav/history/types.ts';
import type { ViewKind } from '#src/logic/view/geometry/types.ts';
import { Selection } from '#src/logic/view/selection/Selection.ts';
import { newTab } from './newTab.ts';
import type { Look, Tab, TabsState } from './types.ts';

/** Puts a new tab after the active one. */
function insert(draft: TabsState, tab: Tab, activate: boolean): void {
  draft.serial += 1;
  draft.tabs[tab.id] = tab;
  draft.order.splice(draft.order.indexOf(draft.active) + 1, 0, tab.id);
  if (activate || !draft.active) draft.active = tab.id;
}

/** Takes a tab away; the neighbor becomes active. */
function remove(draft: TabsState, id: string): void {
  const at = draft.order.indexOf(id);
  draft.order.splice(at, 1);
  delete draft.tabs[id];
  if (draft.active === id) draft.active = draft.order[Math.min(at, draft.order.length - 1)];
}

/** Makes the tab the shown one. */
function show(draft: TabsState, id: string): void {
  draft.active = id;
}

/** Moves the active tab through its history. */
function travel(draft: TabsState, history: History): void {
  const tab = draft.tabs[draft.active];
  const { focus } = history.current;
  tab.history = history;
  tab.selection = new Selection(new Set(focus === null ? [] : [focus]), focus);
}

/** Replaces the selection of the active tab. */
function mark(draft: TabsState, selection: Selection): void {
  draft.tabs[draft.active].selection = selection;
}

/** Replaces the order of the active tab. */
function order(draft: TabsState, sort: Sort): void {
  draft.tabs[draft.active].sort = sort;
}

/** Replaces the view of the active tab. */
function look(draft: TabsState, view: ViewKind): void {
  draft.tabs[draft.active].view = view;
}

/** The open folders, each with its history, selection and look. */
export class TabsStore extends Carburetor<TabsState> {
  /** Starts without tabs: the first folder is asked from the system. */
  constructor() {
    super({ order: [], active: '', tabs: {}, serial: 0 });
  }

  /** The shown tab as it is now; `undefined` before the first one opens. */
  current(): Tab | undefined {
    return this.data.tabs[this.data.active];
  }

  /** Opens a folder in a new tab. */
  open(path: string, style: Look, activate = true): void {
    this.update(insert, newTab(`tab-${this.data.serial + 1}`, path, style), activate);
  }

  /** Closes a tab; the last one stays. */
  close(id: string = this.data.active): void {
    if (this.data.order.length > 1) this.update(remove, id);
  }

  /** Shows a tab. */
  activate(id: string): void {
    if (this.data.tabs[id]) this.update(show, id);
  }

  /** Shows the tab at the position. */
  activateAt(index: number): void {
    this.activate(this.data.order[index]);
  }

  /** Shows the neighbor tab, around the end. */
  step(direction: 1 | -1): void {
    const { order: ids, active } = this.data;
    this.activate(ids[(ids.indexOf(active) + direction + ids.length) % ids.length]);
  }

  /** Changes the history of the shown tab; `change` gets the cursor that is left. */
  navigate(change: (history: History, leaving: string | null) => History): void {
    const tab = this.current();
    if (!tab) return;
    const next = change(tab.history, tab.selection.cursor);
    if (next !== tab.history) this.update(travel, next);
  }

  /** Shows a folder in the shown tab. */
  visit(path: string, focus: string | null = null): void {
    this.navigate((history, leaving) => visit(history, { path, leaving, focus }));
  }

  /** One folder back. */
  @bind
  back(): void {
    this.navigate(goBack);
  }

  /** One folder forward. */
  @bind
  forward(): void {
    this.navigate(goForward);
  }

  /** The folder above, with the cursor on the one that is left. */
  @bind
  up(): void {
    const path = this.current()?.history.current.path;
    const parent = path ? parentOf(path) : null;
    if (path && parent !== null) this.visit(parent, path);
  }

  /** Changes what is selected in the shown tab. */
  select(change: (selection: Selection) => Selection): void {
    const tab = this.current();
    if (tab) this.update(mark, change(tab.selection));
  }

  /** Orders by the column; the same column turns around. */
  sortBy(column: SortColumn): Sort | undefined {
    const tab = this.current();
    if (!tab) return undefined;
    const sort = nextSort(tab.sort, column);
    this.update(order, sort);
    return sort;
  }

  /** Shows the folder of the tab in another way. */
  setView(view: ViewKind): void {
    if (this.current()) this.update(look, view);
  }
}
