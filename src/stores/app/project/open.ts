import { readProject } from '#src/logic/project/readProject.ts';
import { SUFFIX } from '#src/logic/project/suffix.ts';
import { nameOf } from '#src/logic/files/paths/nameOf.ts';
import { errorCode } from '#src/native/desktop/errorCode.ts';
import { readProjectFile } from '#src/native/prefs/projects/read.ts';
import type { AppStore } from '#src/stores/app/AppStore.ts';
import type { SettingsStore } from '#src/stores/settings/SettingsStore.ts';
import type { TabsStore } from '#src/stores/tabs/TabsStore.ts';

export interface Workspace {
  app: AppStore;
  settings: SettingsStore;
  tabs: TabsStore;
}

/** Puts the workspace of a project file in place of the open tabs; `false` when it cannot. */
export async function openProject(file: string, { app, settings, tabs }: Workspace): Promise<boolean> {
  let code = 'INVALID_ARGUMENT';
  try {
    const project = readProject(await readProjectFile(file));
    if (project) {
      for (const key of ['showHidden', 'foldersFirst', 'sidebar'] as const) settings.change(key, project[key]);
      settings.change('sidebarWidth', project.sidebarWidth);
      tabs.reopen(project.tabs, project.active);
      const name = nameOf(file);
      app.remember(name.endsWith(SUFFIX) ? name.slice(0, -SUFFIX.length) : name);
      return true;
    }
  } catch (failure) {
    code = errorCode(failure);
  }
  app.notify('projectFailed', code);
  return false;
}
