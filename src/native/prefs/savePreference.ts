import { store } from '@alef-runtime/api/store';

/** Saves one value and writes it to disk. */
export async function savePreference(key: string, value: unknown): Promise<void> {
  await store.set(key, value);
  await store.flush();
}
