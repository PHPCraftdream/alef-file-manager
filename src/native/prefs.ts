import { app } from '@alef-runtime/api/app';
import { path } from '@alef-runtime/api/path';
import { store } from '@alef-runtime/api/store';
import { isLanguage, type Language } from '../i18n';

export interface Preferences {
  language: Language;
  showHidden: boolean;
}

export async function loadPreferences(): Promise<Preferences> {
  const [language, showHidden] = await Promise.all([store.get('language'), store.get('showHidden')]);
  return { language: isLanguage(language) ? language : 'en', showHidden: showHidden === true };
}

export async function savePreference<K extends keyof Preferences>(key: K, value: Preferences[K]): Promise<void> {
  await store.set(key, value);
  await store.flush();
}

/** The folder opened first: `--root`, else the home folder. */
export async function rootFolder(): Promise<string> {
  const { parsed } = await app.args();
  const given = parsed.root;
  return typeof given === 'string' && given !== '' ? path.normalize(given) : path.home();
}
