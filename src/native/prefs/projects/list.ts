import { fs } from '@alef-runtime/api/fs';
import { path } from '@alef-runtime/api/path';
import { SUFFIX } from '#src/logic/project/suffix.ts';
import { projectsFolder } from './folder.ts';

export interface ProjectFile {
  name: string;
  path: string;
}

/** Whether the entry is a project file. */
function isProject({ kind, name }: { kind: string; name: string }): boolean {
  return kind === 'file' && name.endsWith(SUFFIX);
}

/** The name of the project of the file. */
function titleOf({ name }: { name: string }): string {
  return name.slice(0, -SUFFIX.length);
}

/** The project of the name with the path of its file. */
async function located(folder: string, name: string): Promise<ProjectFile> {
  return { name, path: await path.join(folder, `${name}${SUFFIX}`) };
}

/** The saved projects by name; none before the first is saved. */
export async function listProjects(): Promise<ProjectFile[]> {
  const folder = await projectsFolder();
  if (!(await fs.exists(folder))) return [];
  const entries = await fs.readDir(folder);
  const names = entries.filter(isProject).map(titleOf);
  const found = await Promise.all(names.toSorted().map(located.bind(null, folder)));
  return found;
}
