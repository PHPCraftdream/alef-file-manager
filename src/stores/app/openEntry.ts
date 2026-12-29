import type { Entry } from '#src/logic/files/entries/types.ts';
import { SUFFIX } from '#src/logic/project/suffix.ts';
import { errorCode } from '#src/native/desktop/errorCode.ts';
import { openFile } from '#src/native/desktop/openFile.ts';
import { leadsToFolder } from '#src/native/fs/leadsToFolder.ts';
import type { TabsStore } from '#src/stores/tabs/TabsStore.ts';
import type { AppStore } from './AppStore.ts';

export interface Target {
  tabs: TabsStore;
  app: AppStore;
  /** Whether a folder opens in a tab of its own, behind the shown one. */
  newTab?: boolean;
}

/** Shows a folder in the shown tab or in a new one. */
function enter(path: string, { tabs, newTab }: Target): void {
  const tab = tabs.current();
  // From a page there is no list to enter: a visit opens a tab.
  if (newTab && tab) tabs.open(path, tab, false);
  else tabs.visit(path);
}

/** A folder is entered; anything else is opened by the system. */
export async function openEntry(entry: Entry, target: Target): Promise<void> {
  target.app.dismiss();
  if (entry.kind === 'dir') {
    enter(entry.path, target);
    return;
  }
  if (entry.name.endsWith(SUFFIX)) {
    target.app.ask(entry.path);
    return;
  }
  try {
    if (entry.kind !== 'file' && (await leadsToFolder(entry.path))) enter(entry.path, target);
    else await openFile(entry.path);
  } catch (failure) {
    const code = errorCode(failure);
    target.app.notify(code === 'PERMISSION_DENIED' ? 'openDenied' : 'openFailed', code);
  }
}
