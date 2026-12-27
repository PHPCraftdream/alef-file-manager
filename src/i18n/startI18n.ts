import i18next from 'i18next';
import en from './en.ts';
import he from './he.ts';
import ru from './ru.ts';

/** Loads the translations. */
export async function startI18n(): Promise<void> {
  await i18next.init({
    resources: { en: { translation: en }, ru: { translation: ru }, he: { translation: he } },
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: ['ru', 'en', 'he'],
    interpolation: { escapeValue: false },
  });
}
