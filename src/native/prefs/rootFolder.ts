import { app } from '@alef-runtime/api/app';
import { path } from '@alef-runtime/api/path';

/** The folder opened first: `--root`, else the home folder. */
export async function rootFolder(): Promise<string> {
  const { parsed } = await app.args();
  const given = parsed.root;
  return typeof given === 'string' && given !== '' ? path.normalize(given) : path.home();
}
