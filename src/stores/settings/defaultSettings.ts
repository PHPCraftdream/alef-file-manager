import type { Settings } from './types.ts';

/** A fresh copy of the settings nothing was saved over. */
export function defaultSettings(): Settings {
  return {
    language: 'en',
    theme: 'light',
    showHidden: false,
    foldersFirst: true,
    view: 'table',
    sort: { column: 'name', descending: false },
    group: 'none',
    parts: 'mixed',
    halves: null,
    search: {
      view: 'table', sort: { column: 'path', descending: false }, group: 'none', parts: 'mixed', halves: null,
    },
    sidebar: true,
    sidebarWidth: 224,
    showPlaces: true,
    showDisks: true,
    showPinned: true,
    follow: true,
    pinned: [],
  };
}
