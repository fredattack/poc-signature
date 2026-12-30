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

type CountKey =
  'account.saveText' | 'account.guestText' | 'account.left' | 'gallery.days';

/** `tCount('gallery.days', 2)` reads `gallery.daysOne` or `gallery.daysOther`. */
export const tCount = (key: CountKey, count: number): string =>
  t(count === 1 ? `${key}One` : `${key}Other`, { count });

export const formatDate = (date: Date | string): string =>
  new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(
    new Date(date)
  );

/** Day and month, for a small label. */
export const formatDay = (date: Date): string =>
  new Intl.DateTimeFormat(language, { day: 'numeric', month: 'long' }).format(
    date
  );

export const formatTime = (date: Date): string =>
  new Intl.DateTimeFormat(language, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
