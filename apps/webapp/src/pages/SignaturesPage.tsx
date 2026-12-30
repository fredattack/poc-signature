import { Card } from '@signature/ui/components';
import { colors, spacing, typography } from '@signature/ui/theme/web';

export default function SignaturesPage() {
  return (
    <>
      <h1 style={{ ...typography.displayL, marginBottom: spacing.sm }}>
        Mes signatures
      </h1>
      <p style={{ color: colors.text.secondary, marginBottom: spacing.lg }}>
        Page des signatures, à implémenter.
      </p>

      <Card variant="outlined" padding="lg" style={{ textAlign: 'center' }}>
        <p>
          Cette page utilisera <code>@signature/shared/api</code> pour récupérer
          les signatures.
        </p>
      </Card>
    </>
  );
}
