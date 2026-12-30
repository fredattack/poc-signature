import { colors, outline, typography } from '@signature/ui/theme/web';
import logo from '@signature/ui/assets/logo-sur-couleur.svg';
import { APP_NAME } from '../brand';
import AppName from './AppName';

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
      <img
        src={logo}
        alt={APP_NAME}
        width={1683}
        height={460}
        style={{ height: 'auto', width: 220 }}
      />
      <p style={{ marginTop: 8 }}>Ton selfie. Sa signature. Votre histoire.</p>
      <p
        style={{
          ...typography.caption,
          color: colors.text.inverseSecondary,
          marginTop: 16,
        }}
      >
        © {new Date().getFullYear()} <AppName />. Les stars de cette page sont
        inventées.
      </p>
    </footer>
  );
}
