import { fs } from '@alef-runtime/api/fs';

/** The text of a project file. */
export function readProjectFile(file: string): Promise<string> {
  return fs.readText(file);
}
