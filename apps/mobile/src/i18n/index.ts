import { getLocales } from 'expo-localization';
import { en } from './en';
import { type Dictionary, fr } from './fr';

type Section = keyof Dictionary;
export type TranslationKey = {
  [S in Section]: `${S}.${keyof Dictionary[S] & string}`;
}[Section];

const phoneLanguage = getLocales()[0]?.languageCode;

/** French on a phone set to French, English everywhere else. */
export const language: 'fr' | 'en' = phoneLanguage === 'fr' ? 'fr' : 'en';

const dictionary = language === 'fr' ? fr : en;

export const t = (
  key: TranslationKey,
  values: Record<string, string | number> = {}
): string => {
  const [section, name] = key.split('.') as [Section, string];
  const text = (dictionary[section] as Record<string, string>)[name] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, value: string) =>
    String(values[value] ?? match)
  );
};

/** `tCount('home.count', 2)` reads `home.countOne` or `home.countOther`. */
export const tCount = (key: 'home.count', count: number): string => {
  // French counts zero as singular, English as plural
  const isOne = count === 1 || (count === 0 && language === 'fr');
  return t(isOne ? `${key}One` : `${key}Other`, { count });
};

export const formatDate = (date: Date | string): string =>
  new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(
    new Date(date)
  );

export const formatDateTime = (date: Date | string): string =>
  new Intl.DateTimeFormat(language, {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(date));
