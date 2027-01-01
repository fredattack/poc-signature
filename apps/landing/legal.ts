import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import type { Plugin } from 'vite';
import { languages, locales, type Locale } from './src/i18n/locales';

/** The address of each page, and the name of its text file. */
const files = { privacy: 'confidentialite.md', terms: 'conditions.md' };

export type LegalPage = keyof typeof files;
export type Legal<Value> = Record<Locale, Record<LegalPage, Value>>;

export const legalPages = Object.keys(files) as LegalPage[];

interface LegalOptions {
  /** Folder of the texts, one folder per language. */
  folder: string;
  /** Date of publication, like 2027-01-31. */
  date: string;
  /** Optional parts to show, like "plus,code". */
  parts?: string;
  appName: string;
}

/** Each cell carries the title of its column, for narrow screens. */
const labelCells = (table: string) => {
  const titles = [...table.matchAll(/<th[^>]*>(.*?)<\/th>/g)].map(
    ([, title]) => title
  );
  let cell = 0;
  return table.replace(
    /<td/g,
    () => `<td data-label="${titles[cell++ % titles.length]}"`
  );
};

/** Reads the legal texts. */
export const readLegal = (options: LegalOptions) => {
  const { folder, date, appName } = options;
  const shown = (options.parts ?? '').split(',').map((part) => part.trim());

  const read = (locale: Locale, page: LegalPage) => {
    const file = path.resolve(folder, locale, files[page]);
    const day = new Intl.DateTimeFormat(languages[locale].region, {
      dateStyle: 'long',
      timeZone: 'UTC',
    })
      .format(new Date(date))
      .replace(/^1 /, locale === 'fr' ? '1er ' : '1 ');

    const markdown = fs
      .readFileSync(file, 'utf8')
      .replace(
        /<!-- (\w+):start -->([\s\S]*?)<!-- \1:end -->/g,
        (_match, part: string, text: string) =>
          shown.includes(part) ? text : ''
      )
      .replace(/\{\{DATE\}\}/g, day);

    const blank = /\{\{\w+\}\}/.exec(markdown);
    if (blank) throw new Error(`${file}: ${blank[0]} is missing`);

    const title = /^# (.+)$/m.exec(markdown)?.[1];
    if (!title) throw new Error(`${file}: no title`);

    const html = marked
      .parse(markdown.replace(/^# .+$/m, ''), { async: false })
      .replace(/<table>[\s\S]*?<\/table>/g, labelCells)
      // A barred capital I, see AppName.tsx
      .split(appName)
      .join(`<span class="lp-app-name">${appName}</span>`);

    return { title, html };
  };

  return Object.fromEntries(
    locales.map((locale) => [
      locale,
      Object.fromEntries(legalPages.map((page) => [page, read(locale, page)])),
    ])
  ) as Legal<{ title: string; html: string }>;
};

export type LegalTexts = ReturnType<typeof readLegal>;

/** Gives the page `virtual:legal` (titles) and `virtual:legal/texts`. */
export const legalModules = (texts: LegalTexts): Plugin => {
  const pick = (key: 'title' | 'html') =>
    texts &&
    Object.fromEntries(
      locales.map((locale) => [
        locale,
        Object.fromEntries(
          legalPages.map((page) => [page, texts[locale][page][key]])
        ),
      ])
    );
  const modules: Record<string, () => unknown> = {
    'virtual:legal': () => pick('title') ?? null,
    'virtual:legal/texts': () => pick('html') ?? null,
  };

  return {
    name: 'legal-modules',
    resolveId: (id) => (id in modules ? `\0${id}` : undefined),
    load: (id) => {
      const module = modules[id.slice(1)];
      return module && `export default ${JSON.stringify(module())}`;
    },
  };
};
