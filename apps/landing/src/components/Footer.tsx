import { colors, typography, spacing } from '@signature/ui/theme/web';

export default function Footer() {
  return (
    <footer
      style={{
        padding: `${spacing.xxl}px ${spacing.lg}px`,
        backgroundColor: colors.surface.backgroundDark,
        color: colors.text.inverse,
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div
          style={{
            marginBottom: spacing.xl,
            display: 'flex',
            justifyContent: 'center',
            gap: spacing.xl,
            flexWrap: 'wrap',
          }}
        >
          <a
            href="#"
            style={{
              color: colors.text.inverse,
              textDecoration: 'none',
              opacity: 0.8,
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.8')}
          >
            À propos
          </a>
          <a
            href="#"
            style={{
              color: colors.text.inverse,
              textDecoration: 'none',
              opacity: 0.8,
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.8')}
          >
            Fonctionnalités
          </a>
          <a
            href="#"
            style={{
              color: colors.text.inverse,
              textDecoration: 'none',
              opacity: 0.8,
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.8')}
          >
            Contact
          </a>
          <a
            href="#"
            style={{
              color: colors.text.inverse,
              textDecoration: 'none',
              opacity: 0.8,
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.8')}
          >
            Confidentialité
          </a>
        </div>
        <p
          style={{
            fontSize: typography.caption.fontSize,
            opacity: 0.7,
          }}
        >
          © 2025 SignatureApp. Tous droits réservés.
        </p>
        <p
          style={{
            fontSize: typography.legal.fontSize,
            marginTop: spacing.sm,
            opacity: 0.5,
          }}
        >
          Built with React + Vite - Monorepo Architecture
        </p>
      </div>
    </footer>
  );
}
