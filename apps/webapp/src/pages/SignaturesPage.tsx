import { colors, typography, spacing } from '@signature/ui/theme/web';

export default function SignaturesPage() {
  return (
    <div>
      <h2
        style={{
          fontSize: typography.headingL.fontSize,
          fontWeight: typography.headingL.fontWeight,
          marginBottom: spacing.md,
        }}
      >
        Mes Signatures
      </h2>
      <p style={{ color: colors.text.secondary, marginBottom: spacing.xl }}>
        Page des signatures - À implémenter
      </p>

      <div
        style={{
          padding: spacing.xl,
          backgroundColor: colors.surface.card,
          borderRadius: '12px',
          textAlign: 'center',
        }}
      >
        <p style={{ color: colors.text.tertiary }}>
          Cette page utilisera <code>@signature/shared/api</code> pour récupérer les signatures.
        </p>
      </div>
    </div>
  );
}
