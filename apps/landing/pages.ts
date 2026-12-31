import type { Plugin } from 'vite';
import { legalPages, type LegalPage, type LegalTexts } from './legal';
import {
  fallbackLocale,
  fill,
  languages,
  locales,
  type Locale,
} from './src/i18n/locales';

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * One HTML file per page and language, with its own title, description and
 * links to the other languages: search engines read them without running the
 * page. `/` is for visitors without a language in the address.
 */
export const languagePages = (
  appName: string,
  siteUrl: string,
  legal: LegalTexts
): Plugin => {
  const site = siteUrl.replace(/\/+$/, '');

  const pageFor = (template: string, locale?: Locale, page?: LegalPage) => {
    const { meta } = languages[locale ?? fallbackLocale].messages;
    const text = (value: string) => escape(fill(value, { app: appName }));
    const addressOf = (code: Locale) =>
      `${site}/${code}/${page ? `${page}/` : ''}`;
    const links = [
      ...(locale
        ? [`<link rel="canonical" href="${addressOf(locale)}" />`]
        : []),
      ...locales.map(
        (other) =>
          `<link rel="alternate" hreflang="${other}" href="${addressOf(other)}" />`
      ),
      `<link rel="alternate" hreflang="x-default" href="${page ? addressOf(fallbackLocale) : `${site}/`}" />`,
    ];
    const title =
      legal && locale && page
        ? `${legal[locale][page].title} | {app}`
        : meta.title;

    return template
      .replace('__LANG__', locale ?? fallbackLocale)
      .replace('__TITLE__', () => text(title))
      .replace('__DESCRIPTION__', () => text(meta.description))
      .replace('<!-- languages -->', () => links.join('\n    '));
  };

  return {
    name: 'language-pages',
    transformIndexHtml: {
      order: 'post',
      // The build needs the template as it is, to write one page per language
      handler: (html, { server, originalUrl }) =>
        server
          ? pageFor(
              html,
              locales.find((code) => originalUrl?.startsWith(`/${code}`))
            )
          : html,
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const index = bundle['index.html'];
        if (index?.type !== 'asset') return;
        const template = String(index.source);
        index.source = pageFor(template);
        for (const locale of locales) {
          for (const page of [undefined, ...(legal ? legalPages : [])]) {
            this.emitFile({
              type: 'asset',
              fileName: `${locale}/${page ? `${page}/` : ''}index.html`,
              source: pageFor(template, locale, page),
            });
          }
        }
      },
    },
  };
};
