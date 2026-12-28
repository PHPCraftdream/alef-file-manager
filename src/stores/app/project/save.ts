import { projectText } from '#src/logic/project/projectText.ts';
import { errorCode } from '#src/native/desktop/errorCode.ts';
import { associateProjects } from '#src/native/prefs/projects/associate.ts';
import { writeProjectFile } from '#src/native/prefs/projects/write.ts';
import type { PlacesStore } from '#src/stores/places/PlacesStore.ts';
import type { Workspace } from './open.ts';

/** Saves the open tabs as the project of the name, and makes such files open here. */
export async function saveProject(name: string, { app, settings, tabs, places }: Workspace & { places: PlacesStore }) {
  try {
    await writeProjectFile(name, projectText(tabs.getData(), settings.getData()));
    app.remember(name);
    places.listProjects();
  } catch (failure) {
    app.notify('projectNotSaved', errorCode(failure));
    return;
  }
  // The file is saved either way; only opening it from the outside can be refused.
  try {
    await associateProjects();
  } catch (failure) {
    app.notify('projectNotLinked', errorCode(failure));
  }
}
