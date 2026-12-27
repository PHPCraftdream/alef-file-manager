import { store } from '@alef-runtime/api/store';

/** The saved values of the keys; a key never saved is absent or `undefined`. */
export async function loadPreferences(keys: readonly string[]): Promise<Record<string, unknown>> {
  const values = await Promise.all(keys.map(readPreference));
  const saved: Record<string, unknown> = {};
  for (let at = 0; at < keys.length; at++) saved[keys[at]] = values[at];
  return saved;
}

/** One saved value. */
function readPreference(key: string): Promise<unknown> {
  return store.get(key);
}
