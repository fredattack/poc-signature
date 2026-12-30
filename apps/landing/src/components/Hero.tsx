import { Button, buttonStyle } from '@signature/ui/components';
import {
  colors,
  outline,
  palette,
  radii,
  shadows,
  spacing,
  tilt,
  typography,
} from '@signature/ui/theme/web';
import selfie from '@signature/ui/assets/selfie-1.svg';
import signature from '@signature/ui/assets/signature.svg';

const SignedSelfie = () => (
  <div
    style={{
      backgroundColor: colors.surface.card,
      borderRadius: radii.subtle,
      boxShadow: shadows.object,
      flexShrink: 0,
      maxWidth: '100%',
      padding: '12px 12px 40px',
      position: 'relative',
      transform: `rotate(${tilt.object})`,
      width: 300,
    }}
  >
    <img
      src={selfie}
      alt="Un selfie souriant avec une star, signé par la star"
      style={{
        aspectRatio: '4 / 5',
        borderRadius: radii.subtle,
        display: 'block',
        height: 'auto',
        objectFit: 'cover',
        objectPosition: 'bottom',
        width: '100%',
      }}
    />
    <img
      src={signature}
      alt=""
      style={{
        bottom: '14%',
        filter: 'drop-shadow(0 0 2px #fff) drop-shadow(0 0 3px #fff)',
        left: '26%',
        position: 'absolute',
        transform: `rotate(${tilt.strong})`,
        width: '68%',
      }}
    />
  </div>
);

export default function Hero() {
  return (
    <section
      style={{
        background: `repeating-conic-gradient(from 0deg at 50% 45%, ${palette.sauge600} 0 10deg, ${palette.sauge500} 10deg 20deg)`,
        borderBottom: outline.thick,
        overflow: 'hidden',
        padding: `${spacing.xxl}px ${spacing.md}px`,
      }}
    >
      <div
        style={{
          alignItems: 'center',
          display: 'flex',
          flexWrap: 'wrap',
          gap: spacing.xxl,
          justifyContent: 'center',
          margin: '0 auto',
          maxWidth: 1120,
        }}
      >
        <div
          className="sa-on-dark"
          style={{ color: colors.text.inverse, flex: '1 1 320px' }}
        >
          <h1
            style={{
              ...typography.displayXL,
              marginBottom: spacing.md,
              paintOrder: 'stroke fill',
              WebkitTextStroke: `10px ${colors.border.contour}`,
            }}
          >
            <span style={{ display: 'block' }}>Ton selfie. </span>
            <span style={{ display: 'block' }}>Sa signature. </span>
            <span style={{ color: colors.brand.highlight, display: 'block' }}>
              Votre histoire.
            </span>
          </h1>
          <p
            style={{
              ...typography.button,
              lineHeight: 1.5,
              marginBottom: spacing.lg,
              maxWidth: 520,
            }}
          >
            Transforme tes signatures en fonds d'écran uniques. Disponible sur
            iOS et Android.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: spacing.sm }}>
            <Button variant="action">Télécharger l'app</Button>
            <a
              href="#fonctionnalites"
              className="sa-press"
              style={buttonStyle({ variant: 'secondary' })}
            >
              En savoir plus
            </a>
          </div>
        </div>
        <SignedSelfie />
      </div>
    </section>
  );
}
