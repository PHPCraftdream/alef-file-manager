import { shell } from '@alef-runtime/api/shell';

/** What a double click does on the desktop: a program is started, a document opened. */
export function openFile(target: string): Promise<void> {
  return shell.launch(target);
}
