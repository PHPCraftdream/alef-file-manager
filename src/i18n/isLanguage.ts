import { languages } from './languages.ts';
import type { Language } from './types.ts';

/** Whether the value names a language of the interface. */
export function isLanguage(value: unknown): value is Language {
  return languages.some((language) => language.code === value);
}
