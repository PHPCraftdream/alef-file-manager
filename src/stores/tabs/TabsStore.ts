import { Carburetor, bind, type TReadonly } from '@react-carburetor/core';
import { RESULTS } from '#src/search/results/resultsPane.ts';
import { nextSort } from '#src/logic/files/entries/nextSort.ts';
import type { SortColumn } from '#src/logic/files/entries/types.ts';
import { refilter } from '#src/logic/files/filter/refilter.ts';
import { parentOf } from '#src/logic/files/paths/parentOf.ts';
import { goBack } from '#src/logic/nav/history/goBack.ts';
import { goForward } from '#src/logic/nav/history/goForward.ts';
import { visit } from '#src/logic/nav/history/visit.ts';
import type { History } from '#src/logic/nav/history/types.ts';
import type { ProjectTab } from '#src/logic/project/types.ts';
import { Selection } from '#src/logic/view/selection/Selection.ts';
import { restyle } from '#src/logic/view/style/restyle.ts';
import { styleOf } from '#src/logic/view/style/styleOf.ts';
import type { Half, Style } from '#src/logic/view/style/types.ts';
import { newPane } from './newPane.ts';
import { newTab } from './newTab.ts';
import { paneOf } from './paneOf.ts';
import { tabsOf } from './tabsOf.ts';
import type { Look, Pane, Parts, Tab, TabsState } from './types.ts';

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

/** The list of the active tab that takes the commands. */
function focused(draft: TabsState): Pane {
  const tab = draft.tabs[draft.active];
  return tab.results ?? tab.panes[tab.focus];
}

/** Moves the focused pane through its history; the filters stay with the folder that is left. */
function travel(draft: TabsState, history: History): void {
  const pane = focused(draft);
  const { focus, path } = history.current;
  if (path !== pane.history.current.path) pane.filters = {};
  pane.history = history;
  pane.selection = new Selection(new Set(focus === null ? [] : [focus]), focus);
}

/** Replaces the selection of the focused pane. */
function mark(draft: TabsState, selection: Selection): void {
  focused(draft).selection = selection;
}

/** Changes how the focused pane, or a half of it, shows its folder. */
function dress(draft: TabsState, part: Half | 'all', patch: Partial<Style>): void {
  restyle(focused(draft), part, patch);
}

/** Lists folders and files of the focused pane together or apart. */
function arrange(draft: TabsState, parts: Parts): void {
  const pane = focused(draft);
  pane.filters = refilter(pane.filters, pane.parts, parts);
  pane.parts = parts;
}

/** Changes the filter of a list of the focused pane. */
function sift(draft: TabsState, part: Half | 'all', filter: string | undefined): void {
  focused(draft).filters[part] = filter;
}

/** Puts saved tabs in place of the open ones. */
function load(draft: TabsState, saved: readonly ProjectTab[], active: number): void {
  const tabs = tabsOf(saved, draft.serial);
  draft.serial += tabs.length;
  draft.tabs = {};
  for (const tab of tabs) draft.tabs[tab.id] = tab;
  draft.order = tabs.map(idOf);
  draft.active = draft.order[active];
}

/** The id of the tab. */
function idOf({ id }: Tab): string {
  return id;
}

/** Gives the commands to another pane of the active tab. */
function point(draft: TabsState, index: number): void {
  draft.tabs[draft.active].focus = index;
}

/** Puts a second pane on the same folder next to the only one, or leaves the focused one alone. */
function divide(draft: TabsState): void {
  const tab = draft.tabs[draft.active];
  if (tab.panes.length === 1) {
    const [only] = tab.panes;
    tab.panes.push(newPane(only.history.current.path, only));
    tab.focus = 1;
  } else {
    tab.panes = [tab.panes[tab.focus]];
    tab.focus = 0;
  }
}

/** Shows the folder in the pane beside `from`, splitting the tab when it has one pane. */
function beside(draft: TabsState, from: number, path: string): void {
  const tab = draft.tabs[draft.active];
  const other = tab.panes.length === 1 ? 1 : 1 - from;
  tab.panes[other] = newPane(path, tab.panes[from]);
  tab.focus = other;
}

/** The list to take the folder and the look of: of the shown tab, or of the nearest one that has lists. */
function folderPane(state: TReadonly<TabsState>): TReadonly<Pane> | undefined {
  const at = state.order.indexOf(state.active);
  for (let index = at; index >= 0; index--) {
    const tab = state.tabs[state.order[index]];
    if (tab.panes.length > 0) return tab.panes[tab.focus];
  }
  for (let index = at + 1; index < state.order.length; index++) {
    const tab = state.tabs[state.order[index]];
    if (tab.panes.length > 0) return tab.panes[tab.focus];
  }
  return undefined;
}

/** Whether the tab is the only one that has lists. */
function lastFolders({ order, tabs }: TabsState, id: string): boolean {
  return tabs[id].panes.length > 0 && order.every((other) => other === id || tabs[other].panes.length === 0);
}

/** The open tabs; each shows one or two folders with their history, selection and look. */
export class TabsStore extends Carburetor<TabsState> {
  /** Starts without tabs: the first folder is asked from the system. */
  constructor() {
    super({ order: [], active: '', tabs: {}, serial: 0 });
  }

  /** The pane that takes the commands; `undefined` before the first tab opens. */
  current(): Pane | undefined {
    return paneOf(this.data) as Pane | undefined;
  }

  /** The list that takes the commands: a pane with a folder, or what a search found. */
  list(): Pane | undefined {
    return paneOf(this.data, this.focused()) as Pane | undefined;
  }

  /** The number of the list that takes the commands. */
  focused(): number {
    const tab = this.data.tabs[this.data.active];
    return tab?.results ? RESULTS : tab?.focus ?? 0;
  }

  /** Gives the commands to the pane. */
  focus(index: number): void {
    const tab = this.data.tabs[this.data.active];
    if (tab && tab.focus !== index && index >= 0 && index < tab.panes.length) this.update(point, index);
  }

  /** Opens the folder in the other pane of the shown tab. */
  openBeside(from: number, path: string): void {
    if (this.current()) this.update(beside, from, path);
  }

  /** Splits the shown tab in two, or makes it one again. */
  @bind
  split(): void {
    if (this.current()) this.update(divide);
  }

  /** Opens a folder in a new tab. */
  open(path: string, style: Look, activate = true): void {
    this.update(insert, newTab(`tab-${this.data.serial + 1}`, path, style), activate);
  }

  /** Opens the saved tabs in place of the open ones. */
  reopen(saved: readonly ProjectTab[], active: number): void {
    this.update(load, saved, active);
  }

  /** Shows the settings on their tab, opening it when there is none. */
  @bind
  openSettings(): void {
    const open = this.data.order.find((id) => this.data.tabs[id].page === 'settings');
    if (open) return this.activate(open);
    this.update(insert, { id: `tab-${this.data.serial + 1}`, page: 'settings', panes: [], focus: 0 }, true);
  }

  /** Opens a search tab on the folder, or on the folder of the shown list; `look` is that of its results. */
  openSearch(look: TReadonly<Look>, folder?: string): void {
    const root = folder ?? folderPane(this.data)?.history.current.path ?? '';
    const id = `tab-${this.data.serial + 1}`;
    this.update(insert, { id, page: 'search', root, results: newPane(id, look), panes: [], focus: 0 }, true);
  }

  /** Opens one more tab on the folder of the shown one. */
  @bind
  duplicate(): void {
    const pane = folderPane(this.data) as Pane | undefined;
    if (pane) this.open(pane.history.current.path, pane);
  }

  /** Closes a tab; the last one with lists stays. */
  close(id: string = this.data.active): void {
    if (this.data.tabs[id] && !lastFolders(this.data, id)) this.update(remove, id);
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
    const pane = this.current();
    if (!pane) return;
    const next = change(pane.history, pane.selection.cursor);
    if (next !== pane.history) this.update(travel, next);
  }

  /** Shows a folder in the shown tab; from a page it opens a tab of its own. */
  visit(path: string, focus: string | null = null): void {
    const origin = this.current() ? undefined : (folderPane(this.data) as Pane | undefined);
    if (origin) {
      this.open(path, origin);
      if (focus !== null) this.select(() => new Selection(new Set([focus]), focus));
      return;
    }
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
    const pane = this.list();
    if (pane) this.update(mark, change(pane.selection));
  }

  /** Orders the list or a half by the column; the same column turns around. */
  sortBy(column: SortColumn, part: Half | 'all'): void {
    const pane = this.list();
    if (pane) this.update(dress, part, { sort: nextSort(styleOf(pane, part).sort, column) });
  }

  /** Shows the list or a half in another view or grouping. */
  restyle(part: Half | 'all', patch: Partial<Omit<Style, 'sort'>>): void {
    if (this.list()) this.update(dress, part, patch);
  }

  /** Leaves the names that fit the filter in the list or a half; `undefined` closes the filter. */
  setFilter(part: Half | 'all', filter: string | undefined): void {
    if (this.list()) this.update(sift, part, filter);
  }

  /** Folders and files together or apart. */
  setParts(parts: Parts): void {
    if (this.list()) this.update(arrange, parts);
  }
}
