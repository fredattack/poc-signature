import titles from 'virtual:legal';
import { locale } from './i18n';

/** Titles of the legal pages, or nothing while the pages are off. */
export const legalTitles = titles?.[locale];

export type LegalPageName = 'privacy' | 'terms';
