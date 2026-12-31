import { fr, type Messages } from './fr';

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
} satisfies Record<string, Language>;

export type Locale = keyof typeof languages;

export const locales = Object.keys(languages) as Locale[];

export const isLocale = (value?: string | null): value is Locale =>
  locales.includes(value as Locale);

/** For visitors whose language the page does not speak. */
export const fallbackLocale: Locale =
  locales.find((code: string) => code === 'en') ?? 'fr';

export const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
