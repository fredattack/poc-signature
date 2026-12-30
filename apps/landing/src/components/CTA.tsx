import {
  colors,
  outline,
  radii,
  spacing,
  tilt,
  typography,
} from '@signature/ui/theme/web';
import mascot from '@signature/ui/assets/mascotte.svg';
import { isWaitlistOpen } from '../waitlist';
import WaitlistForm from './WaitlistForm';

export default function CTA() {
  return (
    <section
      id="liste-attente"
      style={{
        backgroundColor: colors.surface.backgroundShade,
        borderTop: outline.thick,
        padding: `${spacing.xxl}px ${spacing.md}px ${spacing.xxl * 1.5}px`,
        textAlign: 'center',
      }}
    >
      <div style={{ margin: '0 auto', maxWidth: 720 }}>
        <img src={mascot} alt="" width={200} height={200} />
        <h2 style={{ ...typography.displayL, marginBottom: spacing.sm }}>
          Prêt pour ta star ?
        </h2>
        <p style={{ marginBottom: spacing.lg }}>
          SignatureApp arrive sur iOS et Android.
          {isWaitlistOpen && ' Laisse ton e-mail pour savoir quand.'}
        </p>
        {isWaitlistOpen ? (
          <WaitlistForm />
        ) : (
          <span
            style={{
              ...typography.headingL,
              backgroundColor: colors.brand.highlight,
              border: outline.thin,
              borderRadius: radii.mild,
              display: 'inline-block',
              padding: `${spacing.xs}px ${spacing.sm}px`,
              transform: `rotate(${tilt.object})`,
            }}
          >
            Bientôt !
          </span>
        )}
      </div>
    </section>
  );
}
