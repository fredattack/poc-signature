import { colors, outline, radii, typography } from '@signature/ui/theme/web';
import { backdrops, outlined } from '../styles';
import SelfieDemo from './SelfieDemo';

export default function Hero() {
  return (
    <header
      id="haut"
      className="lp-hero"
      style={{ borderBottom: outline.thick }}
    >
      <div className="lp-hero-content">
        <div className="lp-hero-text">
          <h1
            style={{
              ...outlined,
              fontSize: 'clamp(50px, 7.4vw, 104px)',
              transform: 'rotate(-2deg)',
            }}
          >
            Ta star signe ton selfie.
          </h1>
          <p className="lp-lead" style={{ fontWeight: 600 }}>
            Tu la croises enfin ? Un gros bouton, 3, 2, 1, clic ! Et ta star
            signe au doigt, directement sur la photo.
          </p>
          <a
            href="#comment"
            className="sa-press lp-hero-more"
            style={{
              ...typography.button,
              alignItems: 'center',
              backgroundColor: colors.surface.card,
              border: outline.thin,
              borderRadius: radii.full,
              color: colors.text.primary,
              display: 'inline-flex',
              minHeight: 56,
              padding: '8px 28px',
              textDecoration: 'none',
            }}
          >
            Comment ça marche
          </a>
          <p style={{ fontWeight: 600 }}>Bientôt sur iPhone, iPad et Android</p>
        </div>
        <div className="lp-hero-demo">
          <div
            aria-hidden="true"
            className="lp-hero-rays"
            style={{ background: backdrops.pop() }}
          />
          <SelfieDemo />
        </div>
      </div>
    </header>
  );
}
