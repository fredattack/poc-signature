import { colors, typography, spacing } from '@signature/ui/theme/web';

const features = [
  {
    title: 'Design Personnalisé',
    description: 'Créez des signatures avec vos propres couleurs, polices et styles.',
    icon: '🎨',
  },
  {
    title: 'Galerie de Templates',
    description: 'Accédez à des centaines de wallpapers et templates premium.',
    icon: '🖼️',
  },
  {
    title: 'Export Haute Qualité',
    description: 'Exportez vos créations en haute résolution pour tous vos appareils.',
    icon: '⚡',
  },
];

export default function Features() {
  return (
    <section style={{ padding: `${spacing.xxl * 2}px ${spacing.lg}px` }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h2
          style={{
            fontSize: typography.displayM.fontSize,
            fontWeight: typography.displayM.fontWeight,
            textAlign: 'center',
            marginBottom: spacing.xxl,
            color: colors.text.primary,
          }}
        >
          Fonctionnalités Puissantes
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: spacing.xl,
          }}
        >
          {features.map((feature) => (
            <div
              key={feature.title}
              style={{
                padding: spacing.xl,
                backgroundColor: colors.surface.card,
                borderRadius: '16px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
                textAlign: 'center',
                transition: 'transform 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.05)';
              }}
            >
              <div style={{ fontSize: '48px', marginBottom: spacing.md }}>
                {feature.icon}
              </div>
              <h3
                style={{
                  fontSize: typography.headingM.fontSize,
                  fontWeight: typography.headingM.fontWeight,
                  marginBottom: spacing.sm,
                  color: colors.text.primary,
                }}
              >
                {feature.title}
              </h3>
              <p style={{ color: colors.text.secondary, lineHeight: 1.6 }}>
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
