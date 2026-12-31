import type { CSSProperties } from 'react';
import AppName from '../components/AppName';
import { APP_NAME } from '../brand';
import {
  fallbackLocale,
  fill,
  isLocale,
  languages,
  type Locale,
} from './locales';

export { fill, languages, locales } from './locales';
export type { Locale } from './locales';

const STORAGE_KEY = 'landing-language';

const remembered = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

export const rememberLocale = (chosen: Locale) => {
  try {
    localStorage.setItem(STORAGE_KEY, chosen);
  } catch {
    // Private browsing: the address still carries the language
  }
};

const localeInAddress = () => {
  const [segment] = window.location.pathname.split('/').filter(Boolean);
  return isLocale(segment) ? segment : undefined;
};

const preferredLocale = (): Locale =>
  [remembered(), ...navigator.languages.map((tag) => tag.split('-')[0])].find(
    isLocale
  ) ?? fallbackLocale;

/** Read once: changing language loads the page of that language. */
export const locale: Locale = localeInAddress() ?? preferredLocale();
export const { region, messages: t } = languages[locale];

export const addressOf = (target: Locale, page = '') =>
  `/${target}/${page && `${page}/`}`;

/** The page after the language: '', 'privacy' or 'terms'. */
export const currentPage = localeInAddress()
  ? (window.location.pathname.split('/')[2] ?? '')
  : '';

/** Gives the visitor of `/` the address of their language. */
export const settleAddress = () => {
  document.documentElement.lang = locale;
  document.title = fill(t.meta.title, { app: APP_NAME });
  if (window.location.pathname === '/') {
    window.history.replaceState(
      null,
      '',
      addressOf(locale) + window.location.search + window.location.hash
    );
  }
};

/** A text with the name of the app and its highlighted words. */
export const rich = (text: string, highlight?: CSSProperties) =>
  text.split(/(\{app\}|\*\*.+?\*\*)/).map((part, i) => {
    if (part === '{app}') return <AppName key={i} />;
    if (!part.startsWith('**')) return part;
    return (
      <span key={i} style={highlight}>
        {part.slice(2, -2)}
      </span>
    );
  });
