import {
  addressOf,
  currentPage,
  languages,
  locale,
  locales,
  rememberLocale,
  t,
} from '../i18n';

/** Real links, for search engines and for who scrolled to the end. */
export default function LanguageLinks() {
  if (locales.length < 2) return null;

  return (
    <nav aria-label={t.nav.language}>
      <ul className="lp-languages">
        {locales.map((code) => (
          <li key={code}>
            <a
              href={addressOf(code, currentPage)}
              hrefLang={code}
              lang={code}
              aria-current={code === locale ? 'page' : undefined}
              onClick={() => rememberLocale(code)}
            >
              {languages[code].name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
