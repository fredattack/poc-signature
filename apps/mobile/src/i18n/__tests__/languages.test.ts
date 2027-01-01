import { DICTIONARIES, languageOf, LANGUAGES } from '../languages';

jest.mock('expo-localization', () => ({ getLocales: () => [] }));

const flat = (dictionary: Record<string, Record<string, string>>) =>
  Object.entries(dictionary).flatMap(([section, texts]) =>
    Object.entries(texts).map(([name, text]): [string, string] => [
      `${section}.${name}`,
      text,
    ])
  );

const valuesOf = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe('languages', () => {
  it.each(LANGUAGES)('has every text in %s, with its values', (language) => {
    const texts = flat(DICTIONARIES[language]);
    const french = flat(DICTIONARIES.fr);
    expect(texts.map(([key]) => key)).toEqual(french.map(([key]) => key));
    texts.forEach(([key, text], index) => {
      expect(`${key} ${text.trim()}`).not.toBe(`${key} `);
      expect([key, valuesOf(text)]).toEqual([
        key,
        valuesOf(french[index]?.[1] ?? ''),
      ]);
      // Straight quotes and long dashes are never wanted on screen
      expect(text).not.toMatch(/['"\u2014]/);
    });
  });

  it('follows the first language of the phone that is known', () => {
    expect(languageOf(['de', 'fr'])).toBe('de');
    expect(languageOf(['pl', 'nl'])).toBe('nl');
    expect(languageOf(['ja'])).toBe('en');
    expect(languageOf([null, undefined])).toBe('en');
  });
});
