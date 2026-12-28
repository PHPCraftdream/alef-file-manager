import { app } from '@alef-runtime/api/app';

/** Makes a double click on a project file start the application with it. */
export function associateProjects(): Promise<void> {
  return app.registerFileTypes();
}
