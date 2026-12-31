import { outline, radii } from '@signature/ui/theme/web';
import {
  addressOf,
  currentPage,
  languages,
  locale,
  locales,
  rememberLocale,
  t,
  type Locale,
} from '../i18n';

const goTo = (target: Locale) => {
  rememberLocale(target);
  window.location.assign(addressOf(target, currentPage) + window.location.hash);
};

/** Shows the short code, and opens the list of the device. */
export default function LanguageMenu() {
  if (locales.length < 2) return null;

  return (
    <div
      className="lp-language"
      style={{ border: outline.thin, borderRadius: radii.full }}
    >
      <span aria-hidden="true">{locale.toUpperCase()}</span>
      <select
        aria-label={t.nav.language}
        value={locale}
        onChange={(event) => goTo(event.target.value as Locale)}
      >
        {locales.map((code) => (
          <option key={code} value={code} lang={code}>
            {languages[code].name}
          </option>
        ))}
      </select>
    </div>
  );
}
