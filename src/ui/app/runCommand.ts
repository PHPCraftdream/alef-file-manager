import type { Operation } from '#src/logic/files/paste/types.ts';
import type { Command } from '#src/logic/nav/shortcuts/types.ts';
import type { AppStore } from '#src/stores/app/AppStore.ts';
import type { FolderStore } from '#src/stores/folder/FolderStore.ts';
import type { PlacesStore } from '#src/stores/places/PlacesStore.ts';
import type { SettingsStore } from '#src/stores/settings/SettingsStore.ts';
import type { TabsStore } from '#src/stores/tabs/TabsStore.ts';
import type { TransferStore } from '#src/stores/transfer/TransferStore.ts';
import type { TreeStore } from '#src/stores/tree/TreeStore.ts';

export interface Stores {
  app: AppStore;
  /** One for every pane. */
  folders: readonly FolderStore[];
  places: PlacesStore;
  settings: SettingsStore;
  tabs: TabsStore;
  transfer: TransferStore;
  tree: TreeStore;
}

/** The folder on screen when it can be acted on: it is the one of the tab and it is read. */
function ready({ folders, tabs }: Stores): string | null {
  const { path, status } = folders[tabs.focused()].getData();
  return status === 'ready' && path === tabs.current()?.history.current.path ? path : null;
}

/** Puts the selected entries on the clipboard, in the order of the list. */
function put(stores: Stores, operation: Operation): void {
  const selection = stores.tabs.current()?.selection;
  if (!selection || ready(stores) === null) return;
  const paths: string[] = [];
  for (const row of stores.folders[stores.tabs.focused()].getData().listing.rows) {
    if (selection.selected.has(row.path)) paths.push(row.path);
  }
  stores.transfer.put(paths, operation);
}

/** Pastes the clipboard into the folder on screen. */
function paste(stores: Stores): void {
  const path = ready(stores);
  if (path !== null) void stores.transfer.paste(path);
}

/** Opens one more tab on the same folder. */
function duplicate({ tabs }: Stores): void {
  const tab = tabs.current();
  if (tab) tabs.open(tab.history.current.path, tab);
}

/** Reads again everything that is on screen. */
function refresh({ folders, places, tree }: Stores): void {
  for (const folder of folders) folder.refresh();
  places.refresh();
  tree.refresh();
}

const ACTIONS: Record<Exclude<Command['name'], 'tab'>, (stores: Stores) => void> = {
  back: ({ tabs }) => tabs.back(),
  forward: ({ tabs }) => tabs.forward(),
  up: ({ tabs }) => tabs.up(),
  refresh,
  copy: (stores) => put(stores, 'copy'),
  cut: (stores) => put(stores, 'cut'),
  paste,
  editPath: ({ app, tabs }) => app.edit(tabs.focused()),
  newTab: duplicate,
  closeTab: ({ tabs }) => tabs.close(),
  nextTab: ({ tabs }) => tabs.step(1),
  previousTab: ({ tabs }) => tabs.step(-1),
  toggleSidebar: ({ settings }) => settings.toggle('sidebar'),
  toggleHidden: ({ settings }) => settings.toggle('showHidden'),
  split: ({ tabs }) => tabs.split(),
  otherPane: ({ tabs }) => tabs.focus(1 - tabs.focused()),
  saveProject: ({ app }) => app.openDialog({ kind: 'saveProject' }),
};

/** Does what the command asks. */
export function runCommand(command: Command, stores: Stores): void {
  if (command.name === 'tab') stores.tabs.activateAt(command.index);
  else ACTIONS[command.name](stores);
}
