import { colors, typography, spacing } from '@signature/ui/theme/web';

export default function Hero() {
  return (
    <section
      style={{
        padding: `${spacing.xxl * 2}px ${spacing.lg}px`,
        background: `linear-gradient(135deg, ${colors.brand.primary} 0%, ${colors.brand.accent} 100%)`,
        color: '#fff',
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1
          style={{
            fontSize: `${typography.displayL.fontSize * 1.5}px`,
            fontWeight: typography.displayL.fontWeight,
            marginBottom: spacing.lg,
            lineHeight: 1.2,
          }}
        >
          Créez des Signatures Uniques
        </h1>
        <p
          style={{
            fontSize: typography.headingM.fontSize,
            marginBottom: spacing.xxl,
            opacity: 0.95,
            lineHeight: 1.6,
          }}
        >
          Personnalisez vos wallpapers avec des signatures élégantes et professionnelles.
          Disponible sur iOS et Android.
        </p>
        <div style={{ display: 'flex', gap: spacing.md, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            style={{
              padding: `${spacing.md}px ${spacing.xl}px`,
              fontSize: typography.body.fontSize,
              fontWeight: 600,
              backgroundColor: '#fff',
              color: colors.brand.primary,
              border: 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
              transition: 'transform 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
          >
            Télécharger l'App
          </button>
          <button
            style={{
              padding: `${spacing.md}px ${spacing.xl}px`,
              fontSize: typography.body.fontSize,
              fontWeight: 600,
              backgroundColor: 'transparent',
              color: '#fff',
              border: '2px solid #fff',
              borderRadius: '12px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            En savoir plus
          </button>
        </div>
      </div>
    </section>
  );
}
