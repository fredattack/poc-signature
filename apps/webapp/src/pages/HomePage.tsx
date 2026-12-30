import { Link } from 'react-router-dom';
import { colors, typography, spacing } from '@signature/ui/theme/web';

export default function HomePage() {
  return (
    <div>
      <h2
        style={{
          fontSize: typography.headingL.fontSize,
          fontWeight: typography.headingL.fontWeight,
          marginBottom: spacing.lg,
        }}
      >
        Bienvenue sur SignatureApp Web
      </h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: spacing.md,
          marginTop: spacing.xl,
        }}
      >
        <Card
          title="Mes Signatures"
          description="Gérez vos signatures personnalisées"
          link="/signatures"
          color={colors.brand.primary}
        />
        <Card
          title="Galerie"
          description="Parcourez la galerie de wallpapers"
          link="/gallery"
          color={colors.brand.accent}
        />
        <Card
          title="Premium"
          description="Accédez aux fonctionnalités premium"
          link="/premium"
          color={colors.brand.secondary}
        />
      </div>

      <div
        style={{
          marginTop: spacing.xxl,
          padding: spacing.lg,
          backgroundColor: colors.surface.card,
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
        }}
      >
        <h3
          style={{
            fontSize: typography.headingM.fontSize,
            marginBottom: spacing.md,
          }}
        >
          À propos de cette app
        </h3>
        <p style={{ lineHeight: 1.6, color: colors.text.secondary }}>
          SignatureApp Web est l'application web du monorepo SignatureApp.
          Elle utilise <strong>@signature/shared</strong> pour les types et API,
          et <strong>@signature/ui</strong> pour le design system.
        </p>
        <ul
          style={{
            marginTop: spacing.md,
            paddingLeft: spacing.lg,
            color: colors.text.secondary,
          }}
        >
          <li>React 18 + Vite</li>
          <li>TypeScript</li>
          <li>React Query pour les requêtes API</li>
          <li>Design system partagé</li>
        </ul>
      </div>
    </div>
  );
}

interface CardProps {
  title: string;
  description: string;
  link: string;
  color: string;
}

function Card({ title, description, link, color }: CardProps) {
  return (
    <Link
      to={link}
      style={{
        display: 'block',
        padding: spacing.lg,
        backgroundColor: colors.surface.card,
        borderRadius: '12px',
        textDecoration: 'none',
        color: 'inherit',
        border: `2px solid transparent`,
        transition: 'all 0.2s',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = color;
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'transparent';
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)';
      }}
    >
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '8px',
          backgroundColor: color,
          marginBottom: spacing.md,
          opacity: 0.2,
        }}
      />
      <h3
        style={{
          fontSize: typography.headingS.fontSize,
          fontWeight: typography.headingS.fontWeight,
          marginBottom: spacing.xs,
        }}
      >
        {title}
      </h3>
      <p style={{ color: colors.text.secondary, fontSize: typography.body.fontSize }}>
        {description}
      </p>
    </Link>
  );
}
