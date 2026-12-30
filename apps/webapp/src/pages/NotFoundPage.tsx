import { Link } from 'react-router-dom';
import { buttonStyle } from '@signature/ui/components';
import { spacing, typography } from '@signature/ui/theme/web';
import mascot from '@signature/ui/assets/mascotte.svg';

export default function NotFoundPage() {
  return (
    <div style={{ textAlign: 'center' }}>
      <img src={mascot} alt="" width={200} height={200} />
      <h1 style={typography.displayXL}>404</h1>
      <p style={{ ...typography.headingL, margin: `${spacing.sm}px 0` }}>
        Cette page n'existe pas
      </p>
      <Link to="/" className="sa-press" style={buttonStyle()}>
        Retour à l'accueil
      </Link>
    </div>
  );
}
