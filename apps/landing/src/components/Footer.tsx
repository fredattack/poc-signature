import { colors, outline, typography } from '@signature/ui/theme/web';
import { t } from '../i18n';
import AppName from './AppName';
import LegalLinks from './LegalLinks';
import LanguageLinks from './LanguageLinks';
import SecretLogo from './SecretLogo';

export default function Footer() {
  return (
    <footer
      className="lp-footer"
      style={{
        backgroundColor: colors.brand.primaryShade,
        borderTop: outline.thick,
        color: colors.text.inverse,
        padding: '40px 24px',
        textAlign: 'center',
      }}
    >
      <SecretLogo />
      <p style={{ marginTop: 8 }}>{t.footer.tagline}</p>
      <LanguageLinks />
      <LegalLinks />
      <p
        style={{
          ...typography.caption,
          color: colors.text.inverseSecondary,
          marginTop: 16,
        }}
      >
        © {new Date().getFullYear()} <AppName />. {t.footer.invented}
      </p>
    </footer>
  );
}
