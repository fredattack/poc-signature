import { Export, Images, Palette, type Icon } from '@phosphor-icons/react';
import {
  colors,
  outline,
  radii,
  shadows,
  spacing,
  typography,
} from '@signature/ui/theme/web';

interface Feature {
  title: string;
  description: string;
  Icon: Icon;
  tile: string;
}

const features: Feature[] = [
  {
    title: 'Un style à toi',
    description:
      'Choisis la couleur du trait et du fond pour chaque signature.',
    Icon: Palette,
    tile: colors.brand.highlight,
  },
  {
    title: '15 modèles',
    description:
      "Du blanc minimaliste à l'aurore boréale : choisis le fond qui va avec ta signature.",
    Icon: Images,
    tile: colors.brand.accent,
  },
  {
    title: 'Prêt à poser',
    description:
      "Enregistre ton fond d'écran en image, directement sur ton téléphone.",
    Icon: Export,
    tile: colors.brand.highlight,
  },
];

export default function Features() {
  return (
    <section
      id="fonctionnalites"
      style={{
        padding: `${spacing.xxl * 1.5}px ${spacing.md}px`,
        scrollMarginTop: 72,
      }}
    >
      <div style={{ margin: '0 auto', maxWidth: 1120 }}>
        <h2
          style={{
            ...typography.displayL,
            marginBottom: spacing.xl,
            textAlign: 'center',
          }}
        >
          Tout pour ta collection
        </h2>
        <div
          style={{
            display: 'grid',
            gap: spacing.md,
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          }}
        >
          {features.map(({ title, description, Icon, tile }) => (
            <div
              key={title}
              style={{
                backgroundColor: colors.surface.card,
                border: outline.thick,
                borderRadius: radii.generous,
                boxShadow: shadows.card,
                padding: spacing.lg,
              }}
            >
              <div
                style={{
                  alignItems: 'center',
                  backgroundColor: tile,
                  border: outline.thin,
                  borderRadius: radii.mild,
                  color: colors.text.onLight,
                  display: 'flex',
                  height: 64,
                  justifyContent: 'center',
                  marginBottom: spacing.md,
                  width: 64,
                }}
              >
                <Icon size={32} weight="bold" aria-hidden />
              </div>
              <h3 style={{ ...typography.headingL, marginBottom: spacing.xs }}>
                {title}
              </h3>
              <p style={{ color: colors.text.secondary }}>{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
