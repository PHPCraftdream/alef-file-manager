import { path } from '@alef-runtime/api/path';

/** The canonical spelling of a path. */
export function normalizePath(text: string): Promise<string> {
  return path.normalize(text);
}
