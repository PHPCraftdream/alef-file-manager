import type { KeyboardEvent } from 'react';
import type { Entry } from '#src/logic/files/entries/types.ts';
import type { Layout } from '#src/logic/view/layout/Layout.ts';
import { modeOf } from '#src/logic/view/selection/modeOf.ts';
import { moveIndex } from '#src/logic/view/selection/moveIndex.ts';
import { select } from '#src/logic/view/selection/select.ts';
import { selectAll } from '#src/logic/view/selection/selectAll.ts';
import { Selection } from '#src/logic/view/selection/Selection.ts';
import { typeAhead } from '#src/logic/view/selection/typeAhead.ts';
import type { SelectMode } from '#src/logic/view/selection/types.ts';
import { openEntry, type Target } from '#src/stores/app/openEntry.ts';
import type { Listed } from '#src/stores/folder/Listing.ts';

export interface Typed {
  text: string;
  at: number;
}

export interface KeyContext extends Target {
  listing: Listed;
  layout: Layout;
  /** Rows in one page. */
  page: number;
  /** What was typed to find a name. */
  typed: Typed;
}

/** Picks the row in the shown tab. */
function pick({ tabs, listing }: KeyContext, index: number, mode: SelectMode): void {
  tabs.select((selection) => select(selection, listing.rows, index, mode));
}

/** Jumps to a name that begins with what was typed. */
function find(context: KeyContext, from: number, key: string): void {
  const now = Date.now();
  const { typed, listing } = context;
  typed.text = now - typed.at > 700 ? key : typed.text + key;
  typed.at = now;
  const found = typeAhead(listing.rows, from, typed.text);
  if (found !== null) pick(context, found, 'single');
}

/** Opens what the cursor is on; with `Ctrl` a folder opens in a new tab. */
function open(context: KeyContext, entry: Entry | undefined, aside: boolean): void {
  if (entry) void openEntry(entry, { tabs: context.tabs, app: context.app, newTab: aside });
}

/** Nothing selected, the cursor stays. */
function cleared({ cursor }: Selection): Selection {
  return new Selection(new Set(), cursor);
}

/** The keys that do not move the cursor; `false` for a key the list leaves alone. */
function act(event: KeyboardEvent, context: KeyContext, index: number): boolean {
  const control = event.ctrlKey || event.metaKey;
  const { tabs, listing } = context;
  if (event.key === 'Enter') open(context, listing.rows[index], control);
  else if (event.key === 'Escape') tabs.select(cleared);
  else if (control && event.code === 'KeyA') tabs.select((selection) => selectAll(selection, listing.rows));
  else if (control && event.key === ' ') pick(context, index, 'toggle');
  else if (!control && event.key.length === 1) find(context, index, event.key);
  else return false;
  return true;
}

/** Which way a moved cursor selects. */
function movingMode(event: KeyboardEvent): SelectMode {
  if (event.shiftKey) return modeOf(event);
  return event.ctrlKey || event.metaKey ? 'cursor' : 'single';
}

/** A key pressed in the list; `true` when the list took it. */
export function viewKeys(event: KeyboardEvent, context: KeyContext): boolean {
  if (event.altKey) return false;
  const { listing, layout, page } = context;
  const index = listing.indexOf(context.tabs.current()?.selection.cursor ?? null);
  const rtl = document.documentElement.dir === 'rtl';
  const target = moveIndex({ key: event.key, index, page, rtl, layout });
  if (target === null) return act(event, context, index);
  pick(context, target, movingMode(event));
  return true;
}
