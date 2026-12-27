import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en';
import he from './he';
import ru from './ru';

export type Language = 'ru' | 'en' | 'he';
export const languages: readonly { code: Language; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'ru', name: 'Русский' },
  { code: 'he', name: 'עברית' },
];

export const isLanguage = (value: unknown): value is Language => languages.some(language => language.code === value);

i18n.on('languageChanged', language => {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
});

export const i18nReady = i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ru: { translation: ru }, he: { translation: he } },
  lng: 'en',
  fallbackLng: 'en',
  supportedLngs: ['ru', 'en', 'he'],
  interpolation: { escapeValue: false },
});

export default i18n;
