import { colors, typography, spacing } from '@signature/ui/theme/web';

export default function CTA() {
  return (
    <section
      style={{
        padding: `${spacing.xxl * 2}px ${spacing.lg}px`,
        backgroundColor: colors.brand.secondary,
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h2
          style={{
            fontSize: typography.displayM.fontSize,
            fontWeight: typography.displayM.fontWeight,
            marginBottom: spacing.lg,
            color: colors.text.primary,
          }}
        >
          Prêt à Commencer ?
        </h2>
        <p
          style={{
            fontSize: typography.headingS.fontSize,
            marginBottom: spacing.xxl,
            color: colors.text.secondary,
            lineHeight: 1.6,
          }}
        >
          Téléchargez SignatureApp dès maintenant et commencez à créer des signatures uniques
          pour vos wallpapers.
        </p>
        <button
          style={{
            padding: `${spacing.md}px ${spacing.xxl}px`,
            fontSize: typography.headingS.fontSize,
            fontWeight: 600,
            backgroundColor: colors.brand.primary,
            color: '#fff',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)';
          }}
        >
          Télécharger Gratuitement
        </button>
      </div>
    </section>
  );
}
