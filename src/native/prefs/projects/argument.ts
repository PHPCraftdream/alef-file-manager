import { app } from '@alef-runtime/api/app';

/** The project file the application was started with: `--project`. */
export async function projectArgument(): Promise<string | undefined> {
  const { parsed } = await app.args();
  const given = parsed.project;
  return typeof given === 'string' && given !== '' ? given : undefined;
}
