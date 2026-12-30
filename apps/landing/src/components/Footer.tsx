import { colors, outline, spacing, typography } from '@signature/ui/theme/web';

const links = [
  { label: 'À propos', href: '#' },
  { label: 'Fonctionnalités', href: '#fonctionnalites' },
  { label: 'Contact', href: '#' },
  { label: 'Confidentialité', href: '#' },
];

export default function Footer() {
  return (
    <footer
      className="sa-on-dark"
      style={{
        backgroundColor: colors.brand.primaryShade,
        borderTop: outline.thick,
        color: colors.text.inverse,
        padding: `${spacing.xl}px ${spacing.md}px`,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          fontWeight: 600,
          gap: `${spacing.sm}px ${spacing.lg}px`,
          justifyContent: 'center',
          marginBottom: spacing.lg,
        }}
      >
        {links.map(({ label, href }) => (
          <a key={label} href={href} className="sa-link">
            {label}
          </a>
        ))}
      </div>
      <p style={{ ...typography.caption, color: colors.text.inverseSecondary }}>
        © 2025 SignatureApp. Tous droits réservés.
      </p>
    </footer>
  );
}
