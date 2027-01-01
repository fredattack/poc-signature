import { getLocales } from 'expo-localization';
import type { Dictionary } from './fr';
import { DICTIONARIES, type Language, languageOf } from './languages';

export { type Language, LANGUAGE_NAMES, LANGUAGES } from './languages';

type Section = keyof Dictionary;
export type TranslationKey = {
  [S in Section]: `${S}.${keyof Dictionary[S] & string}`;
}[Section];

export const phoneLanguage = languageOf(
  getLocales().map(({ languageCode }) => languageCode)
);

let language: Language = phoneLanguage;
let dictionary: Dictionary = DICTIONARIES[language];

export const getLanguage = (): Language => language;

/** Only the language store calls it: the screens have to be drawn again. */
export const speak = (chosen: Language) => {
  language = chosen;
  dictionary = DICTIONARIES[chosen];
};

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

/** As on a lock screen: no AM nor PM in English. */
export const formatTime = (date: Date): string =>
  new Intl.DateTimeFormat(language, { hour: '2-digit', minute: '2-digit' })
    .format(date)
    .replace(/\s?[AP]M$/, '');
