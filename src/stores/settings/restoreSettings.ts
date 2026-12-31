import type { Settings } from './types.ts';

const VIEWS: readonly unknown[] = ['table', 'list', 'icons'];
const GROUPS: readonly unknown[] = ['none', 'day', 'week', 'month'];
const PARTS: readonly unknown[] = ['mixed', 'beside', 'stacked'];
const COLUMNS: readonly unknown[] = ['name', 'size', 'type', 'modified'];

/** The columns of what a search found. */
const FOUND: readonly unknown[] = [...COLUMNS, 'path'];

const LANGUAGES: readonly unknown[] = ['en', 'ru', 'he'];

const THEMES: readonly unknown[] = ['dark', 'light', 'contrast'];

/** Whether the value is an order. */
function isSort(value: unknown, columns: readonly unknown[] = COLUMNS): boolean {
  const sort = value as { column?: unknown; descending?: unknown } | null | undefined;
  return !!sort && columns.includes(sort.column) && typeof sort.descending === 'boolean';
}

/** Whether the value is the styles of both halves. */
function isHalves(value: unknown, columns?: readonly unknown[]): boolean {
  const halves = value as { dirs?: unknown; files?: unknown } | undefined;
  return isStyle(halves?.dirs, columns) && isStyle(halves?.files, columns);
}

/** Whether the value is the style of a list. */
function isStyle(value: unknown, columns?: readonly unknown[]): boolean {
  const style = value as { sort?: unknown; view?: unknown; group?: unknown } | null | undefined;
  return !!style && isSort(style.sort, columns) && VIEWS.includes(style.view) && GROUPS.includes(style.group);
}

/** Whether the value is the look of the results of a search. */
function isSearch(value: unknown): boolean {
  if (!isStyle(value, FOUND)) return false;
  const { parts, halves } = value as { parts?: unknown; halves?: unknown };
  return PARTS.includes(parts) && (halves === null || isHalves(halves, FOUND));
}

/** Whether the saved value can stand for this setting. */
function fits(key: keyof Settings, value: unknown, fallback: unknown): boolean {
  if (key === 'language') return LANGUAGES.includes(value);
  if (key === 'theme') return THEMES.includes(value);
  if (key === 'view') return VIEWS.includes(value);
  if (key === 'group') return GROUPS.includes(value);
  if (key === 'parts') return PARTS.includes(value);
  if (key === 'sort') return isSort(value);
  if (key === 'halves') return value === null || isHalves(value);
  if (key === 'search') return isSearch(value);
  if (key === 'pinned') return Array.isArray(value) && value.every(isText);
  if (key === 'sidebarWidth') return typeof value === 'number' && value >= 160 && value <= 480;
  return typeof value === typeof fallback;
}

/** Whether the value is a string. */
function isText(value: unknown): boolean {
  return typeof value === 'string';
}

/** The saved settings over the defaults; what does not fit is dropped. */
export function restoreSettings(saved: Record<string, unknown>, defaults: Settings): Settings {
  const result: Record<string, unknown> = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof Settings)[]) {
    if (fits(key, saved[key], defaults[key])) result[key] = saved[key];
  }
  return result as unknown as Settings;
}
