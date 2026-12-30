import {
  colors,
  fonts,
  outline,
  radii,
  shadows,
  typography,
} from '@signature/ui/theme/web';
import { APP_NAME } from '../brand';
import { isWaitlistOpen } from '../waitlist';

const links = [
  { label: 'Comment ça marche', href: '#comment' },
  { label: 'Ton mur', href: '#mur' },
  { label: 'Fonds d’écran', href: '#fonds' },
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
      <a
        href="#haut"
        className="sa-link"
        style={{
          fontFamily: fonts.display,
          fontSize: 'clamp(18px, 6vw, 24px)',
          fontWeight: 900,
          letterSpacing: '-0.045em',
        }}
      >
        {APP_NAME}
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
