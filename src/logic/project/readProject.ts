import { defaultSettings } from '#src/stores/settings/defaultSettings.ts';
import { restoreSettings } from '#src/stores/settings/restoreSettings.ts';
import type { Project, ProjectPane, ProjectTab } from './types.ts';

/** No workspace has more tabs than this. */
const MOST = 100;

/** Whether the value is a plain object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Whether a part was read. */
function isThere<T>(value: T | null): value is T {
  return value !== null;
}

/** A list of a saved tab; what does not fit of its look is taken from the defaults. */
function readPane(value: unknown): ProjectPane | null {
  if (!isRecord(value) || typeof value.path !== 'string' || value.path === '') return null;
  const { view, sort, group, parts, halves } = restoreSettings(value, defaultSettings());
  return { path: value.path, view, sort, group, parts, halves };
}

/** A saved tab with one list or two. */
function readTab(value: unknown): ProjectTab | null {
  if (!isRecord(value) || !Array.isArray(value.panes)) return null;
  const panes = value.panes.slice(0, 2).map(readPane).filter(isThere);
  if (panes.length === 0) return null;
  return { panes, focus: value.focus === 1 && panes.length === 2 ? 1 : 0 };
}

/** The data of the text; `undefined` when it is not JSON. */
function parsed(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** The workspace of a project file; `null` when the text is not one. The file is not trusted. */
export function readProject(text: string): Project | null {
  const data = parsed(text);
  if (!isRecord(data) || data.alefProject !== 1 || !Array.isArray(data.tabs)) return null;
  const tabs = data.tabs.slice(0, MOST).map(readTab).filter(isThere);
  if (tabs.length === 0) return null;
  const { showHidden, foldersFirst, sidebar, sidebarWidth } = restoreSettings(data, defaultSettings());
  const asked = typeof data.active === 'number' ? data.active : 0;
  const active = Number.isInteger(asked) && asked >= 0 && asked < tabs.length ? asked : 0;
  return { tabs, active, showHidden, foldersFirst, sidebar, sidebarWidth };
}
