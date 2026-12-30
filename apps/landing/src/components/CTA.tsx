import { Button } from '@signature/ui/components';
import { colors, outline, spacing, typography } from '@signature/ui/theme/web';
import mascot from '@signature/ui/assets/mascotte.svg';

export default function CTA() {
  return (
    <section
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
          Télécharge SignatureApp et crée tes premiers fonds d'écran signés.
        </p>
        <Button variant="action" size="lg">
          Télécharger gratuitement
        </Button>
      </div>
    </section>
  );
}
