import { addressOf, locale } from '../i18n';
import { legalTitles, type LegalPageName } from '../legal';

const pages: LegalPageName[] = ['privacy', 'terms'];
const titles = legalTitles;

export default function LegalLinks() {
  if (!titles) return null;

  return (
    <ul className="lp-languages">
      {pages.map((page) => (
        <li key={page}>
          <a href={addressOf(locale, page)}>{titles[page]}</a>
        </li>
      ))}
    </ul>
  );
}
