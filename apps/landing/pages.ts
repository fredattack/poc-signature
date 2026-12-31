import type { Plugin } from 'vite';
import { fallbackLocale, fill, languages, locales } from './src/i18n/locales';

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * One HTML file per language, with its own title, description and links to the
 * other languages: search engines read them without running the page.
 * `/` is for visitors without a language in the address.
 */
export const languagePages = (appName: string, siteUrl: string): Plugin => {
  const site = siteUrl.replace(/\/+$/, '');

  const pageFor = (template: string, locale?: (typeof locales)[number]) => {
    const { meta } = languages[locale ?? fallbackLocale].messages;
    const text = (value: string) => escape(fill(value, { app: appName }));
    const links = [
      ...(locale ? [`<link rel="canonical" href="${site}/${locale}/" />`] : []),
      ...locales.map(
        (other) =>
          `<link rel="alternate" hreflang="${other}" href="${site}/${other}/" />`
      ),
      `<link rel="alternate" hreflang="x-default" href="${site}/" />`,
    ];

    return template
      .replace('__LANG__', locale ?? fallbackLocale)
      .replace('__TITLE__', () => text(meta.title))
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
          this.emitFile({
            type: 'asset',
            fileName: `${locale}/index.html`,
            source: pageFor(template, locale),
          });
        }
      },
    },
  };
};
