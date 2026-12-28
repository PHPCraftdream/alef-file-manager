import { fs } from '@alef-runtime/api/fs';
import { path } from '@alef-runtime/api/path';
import { SUFFIX } from '#src/logic/project/suffix.ts';
import { projectsFolder } from './folder.ts';

/** Saves the text as the project of the name, replacing one of the same name. */
export async function writeProjectFile(name: string, text: string): Promise<void> {
  const folder = await projectsFolder();
  await fs.mkdir(folder, { recursive: true });
  await fs.writeText(await path.join(folder, `${name}${SUFFIX}`), text);
}
