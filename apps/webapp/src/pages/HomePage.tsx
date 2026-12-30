import { Link } from 'react-router-dom';
import { Crown, Images, Signature, type Icon } from '@phosphor-icons/react';
import { Card, cardStyle } from '@signature/ui/components';
import {
  colors,
  outline,
  radii,
  spacing,
  typography,
} from '@signature/ui/theme/web';

export default function HomePage() {
  return (
    <>
      <h1 style={typography.displayL}>Bienvenue sur SignatureApp</h1>

      <div
        style={{
          display: 'grid',
          gap: spacing.md,
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          margin: `${spacing.lg}px 0`,
        }}
      >
        <LinkCard
          title="Mes signatures"
          description="Retrouve et range tes signatures"
          link="/signatures"
          tile={colors.surface.backgroundShade}
          Icon={Signature}
        />
        <LinkCard
          title="Galerie"
          description="Parcours les fonds d'écran"
          link="/gallery"
          tile={colors.brand.accent}
          Icon={Images}
        />
        <LinkCard
          title="Premium"
          description="Débloque les fonctions premium"
          link="/premium"
          tile={colors.brand.highlight}
          Icon={Crown}
        />
      </div>

      <Card variant="filled">
        <h2 style={{ ...typography.headingL, marginBottom: spacing.sm }}>
          À propos de cette app
        </h2>
        <p>
          SignatureApp Web est l'application web du monorepo SignatureApp. Elle
          utilise <strong>@signature/shared</strong> pour les types et l'API, et{' '}
          <strong>@signature/ui</strong> pour le design system.
        </p>
        <ul style={{ marginTop: spacing.sm, paddingLeft: spacing.md }}>
          <li>React 18 + Vite</li>
          <li>TypeScript</li>
          <li>React Query pour les requêtes API</li>
          <li>Design system partagé</li>
        </ul>
      </Card>
    </>
  );
}

interface LinkCardProps {
  title: string;
  description: string;
  link: string;
  tile: string;
  Icon: Icon;
}

function LinkCard({ title, description, link, tile, Icon }: LinkCardProps) {
  return (
    <Link
      to={link}
      className="sa-lift"
      style={{ ...cardStyle(), color: 'inherit', textDecoration: 'none' }}
    >
      <div
        style={{
          alignItems: 'center',
          backgroundColor: tile,
          border: outline.thin,
          borderRadius: radii.mild,
          color: colors.text.onLight,
          display: 'flex',
          height: 56,
          justifyContent: 'center',
          marginBottom: spacing.sm,
          width: 56,
        }}
      >
        <Icon size={28} weight="bold" aria-hidden />
      </div>
      <h2 style={{ ...typography.headingL, marginBottom: spacing.micro }}>
        {title}
      </h2>
      <p style={{ color: colors.text.secondary }}>{description}</p>
    </Link>
  );
}
