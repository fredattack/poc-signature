import { de } from './de';
import { en } from './en';
import { es } from './es';
import { type Dictionary, fr } from './fr';
import { it } from './it';
import { nl } from './nl';

export type Language = 'fr' | 'en' | 'nl' | 'it' | 'de' | 'es';

/** Every language is written in its own words, so that anyone finds theirs. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  fr: 'Français',
  en: 'English',
  nl: 'Nederlands',
  it: 'Italiano',
  de: 'Deutsch',
  es: 'Español',
};

export const DICTIONARIES: Record<Language, Dictionary> = {
  fr,
  en,
  nl,
  it,
  de,
  es,
};

export const LANGUAGES = Object.keys(LANGUAGE_NAMES) as Language[];

const isKnown = (code: string | null | undefined): code is Language =>
  LANGUAGES.some((language) => language === code);

/** First language of the phone that the app speaks, or else English. */
export const languageOf = (codes: (string | null | undefined)[]): Language =>
  codes.find(isKnown) ?? 'en';
