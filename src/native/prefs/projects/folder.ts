import { path } from '@alef-runtime/api/path';

/** Where projects are kept: a folder of the documents, to be seen, backed up and moved by hand. */
export async function projectsFolder(): Promise<string> {
  return path.join(await path.documents(), 'Alef Projects');
}
