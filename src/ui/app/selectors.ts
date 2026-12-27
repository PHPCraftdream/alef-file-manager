import type { TReadonly } from '@react-carburetor/core';
import type { Settings } from '#src/stores/settings/types.ts';
import type { TabsState } from '#src/stores/tabs/types.ts';

export const selectors = {
  /** The language of the interface. */
  language: (settings: TReadonly<Settings>): string => settings.language,
  /** The colours of the interface. */
  theme: (settings: TReadonly<Settings>): string => settings.theme,
  /** The folder of the shown tab. */
  shownPath: (state: TReadonly<TabsState>): string => state.tabs[state.active]?.history.current.path ?? '',
  /** What the order of the shown tab is, as one comparable word. */
  tabOrder: (state: TReadonly<TabsState>): string => {
    const sort = state.tabs[state.active]?.sort;
    return sort ? `${sort.column} ${sort.descending}` : '';
  },
  /** The settings that change what is listed. */
  listed: (settings: TReadonly<Settings>): string => `${settings.showHidden} ${settings.foldersFirst}`,
  /** The settings that change what the tree opens by itself. */
  following: ({ follow, showPlaces, showDisks }: TReadonly<Settings>): string =>
    `${follow} ${showPlaces} ${showDisks}`,
};
