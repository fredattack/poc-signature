import { colors, outline, typography } from '@signature/ui/theme/web';
import { APP_NAME } from '../brand';

export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: colors.brand.primaryShade,
        borderTop: outline.thick,
        color: colors.text.inverse,
        padding: '40px 24px',
        textAlign: 'center',
      }}
    >
      <p style={typography.headingL}>{APP_NAME}</p>
      <p style={{ marginTop: 8 }}>Ton selfie. Sa signature. Votre histoire.</p>
      <p
        style={{
          ...typography.caption,
          color: colors.text.inverseSecondary,
          marginTop: 16,
        }}
      >
        © {new Date().getFullYear()} {APP_NAME}. Les stars de cette page sont
        inventées.
      </p>
    </footer>
  );
}
