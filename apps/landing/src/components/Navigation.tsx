import {
  colors,
  outline,
  radii,
  shadows,
  typography,
} from '@signature/ui/theme/web';
import logo from '@signature/ui/assets/logo.svg';
import { APP_NAME } from '../brand';
import { addressOf, currentPage, locale, t } from '../i18n';
import { isWaitlistOpen } from '../waitlist';
import LanguageMenu from './LanguageMenu';

// The sections are on the landing page
const home = currentPage ? addressOf(locale) : '';

const links = [
  { label: t.nav.steps, href: `${home}#comment` },
  { label: t.nav.wall, href: `${home}#mur` },
  { label: t.nav.wallpaper, href: `${home}#fonds` },
  { label: t.nav.plans, href: `${home}#prix` },
];

export default function Navigation() {
  return (
    <nav
      aria-label={t.nav.label}
      className="lp-nav"
      style={{
        backgroundColor: colors.surface.card,
        border: outline.thick,
        borderRadius: radii.full,
        boxShadow: shadows.card,
      }}
    >
      <a href={`${home}#haut`} style={{ display: 'flex' }}>
        <img
          src={logo}
          alt={APP_NAME}
          width={1683}
          height={460}
          className="lp-logo"
        />
      </a>
      <div className="lp-nav-links">
        {links.map(({ label, href }) => (
          <a key={href} href={href} className="sa-link">
            {label}
          </a>
        ))}
      </div>
      <div className="lp-nav-actions">
        <LanguageMenu />
        <a
          href={`${home}#liste-attente`}
          className="sa-press lp-nav-cta"
          style={{
            ...typography.button,
            alignItems: 'center',
            backgroundColor: colors.border.contour,
            borderRadius: radii.full,
            color: colors.text.inverse,
            display: 'inline-flex',
            minHeight: 44,
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          {isWaitlistOpen ? t.nav.notifyMe : t.nav.soon}
        </a>
      </div>
    </nav>
  );
}
