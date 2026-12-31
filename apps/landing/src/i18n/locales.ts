import { de } from './de';
import { en } from './en';
import { es } from './es';
import { fr, type Messages } from './fr';
import { it } from './it';
import { nl } from './nl';

interface Language {
  /** Name shown in the language menu. */
  name: string;
  /** For dates and prices. */
  region: string;
  messages: Messages;
}

/**
 * The languages of the page, each at its own address: /fr/, /en/...
 * To add one: a file like fr.ts, its three screens in src/assets/screens, and
 * a line here and in src/screens.ts.
 */
export const languages = {
  fr: { name: 'Français', region: 'fr-BE', messages: fr },
  en: { name: 'English', region: 'en-US', messages: en },
  nl: { name: 'Nederlands', region: 'nl-BE', messages: nl },
  it: { name: 'Italiano', region: 'it-IT', messages: it },
  de: { name: 'Deutsch', region: 'de-DE', messages: de },
  es: { name: 'Español', region: 'es-ES', messages: es },
} satisfies Record<string, Language>;

export type Locale = keyof typeof languages;

export const locales = Object.keys(languages) as Locale[];

export const isLocale = (value?: string | null): value is Locale =>
  locales.includes(value as Locale);

/** For visitors whose language the page does not speak. */
export const fallbackLocale: Locale = 'en';

export const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
