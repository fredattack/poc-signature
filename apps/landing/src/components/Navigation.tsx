import {
  colors,
  outline,
  radii,
  shadows,
  typography,
} from '@signature/ui/theme/web';
import logo from '@signature/ui/assets/logo.svg';
import { APP_NAME } from '../brand';
import { isWaitlistOpen } from '../waitlist';

const links = [
  { label: 'Comment ça marche', href: '#comment' },
  { label: 'Ton mur', href: '#mur' },
  { label: 'Fonds d’écran', href: '#fonds' },
  { label: 'Prix', href: '#prix' },
];

export default function Navigation() {
  return (
    <nav
      aria-label="Navigation"
      className="lp-nav"
      style={{
        backgroundColor: colors.surface.card,
        border: outline.thick,
        borderRadius: radii.full,
        boxShadow: shadows.card,
      }}
    >
      <a href="#haut" style={{ display: 'flex' }}>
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
      <a
        href="#liste-attente"
        className="sa-press"
        style={{
          ...typography.button,
          alignItems: 'center',
          backgroundColor: colors.border.contour,
          borderRadius: radii.full,
          color: colors.text.inverse,
          display: 'inline-flex',
          fontSize: 16,
          minHeight: 44,
          padding: '0 min(20px, 3.6vw)',
          textDecoration: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        {isWaitlistOpen ? 'Préviens-moi' : 'Bientôt'}
      </a>
    </nav>
  );
}
