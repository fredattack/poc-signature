import { Link } from 'react-router-dom';
import { colors, typography, spacing } from '@signature/ui/theme/web';

export default function NotFoundPage() {
  return (
    <div style={{ textAlign: 'center', paddingTop: spacing.xxl }}>
      <h1
        style={{
          fontSize: typography.displayL.fontSize,
          fontWeight: typography.displayL.fontWeight,
          color: colors.feedback.critical,
          marginBottom: spacing.md,
        }}
      >
        404
      </h1>
      <p
        style={{
          fontSize: typography.headingM.fontSize,
          color: colors.text.secondary,
          marginBottom: spacing.xl,
        }}
      >
        Page non trouvée
      </p>
      <Link
        to="/"
        style={{
          display: 'inline-block',
          padding: `${spacing.sm}px ${spacing.lg}px`,
          backgroundColor: colors.brand.primary,
          color: '#fff',
          textDecoration: 'none',
          borderRadius: '8px',
          fontWeight: 500,
        }}
      >
        Retour à l'accueil
      </Link>
    </div>
  );
}
