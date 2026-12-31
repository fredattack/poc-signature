import {
  colors,
  outline,
  palette,
  radii,
  shadows,
  typography,
} from '@signature/ui/theme/web';
import { APP_NAME } from '../brand';
import { backdrops } from '../styles';
import AppName from './AppName';

const free = [
  {
    count: '1',
    title: 'selfie signé sans compte',
    text: 'Pour essayer tout de suite. Il est gardé 7 jours : crée un compte pour ne pas le perdre.',
  },
  {
    count: '3',
    title: 'selfies signés avec un compte',
    text: 'Le compte est gratuit, et ils restent sur ton mur sans limite de temps.',
  },
];

const plus = [
  'Des selfies signés sans limite',
  'Tes images en haute définition',
  'Des styles pour habiller tes selfies',
  'La vidéo de la signature qui se trace',
  'Les retouches après coup : recadrer la photo, déplacer, réduire ou recolorer la signature',
];

const prices = [
  { amount: '14,99 €', period: 'par an' },
  { amount: '29,99 €', period: 'à vie' },
];

const card = {
  border: outline.thick,
  borderRadius: radii.generous,
  boxShadow: shadows.card,
};

export default function Plans() {
  return (
    <section
      id="prix"
      style={{
        backgroundColor: colors.surface.backgroundTint,
        borderTop: outline.thick,
      }}
    >
      <div className="lp-section">
        <h2 className="lp-title" style={typography.displayL}>
          Tes trois premières stars sont gratuites
        </h2>
        <div className="lp-plans">
          <div
            className="lp-plan"
            style={{ ...card, backgroundColor: colors.surface.card }}
          >
            <h3 style={typography.displayM}>Gratuit</h3>
            <ul className="lp-plan-free">
              {free.map(({ count, title, text }) => (
                <li key={count}>
                  <span
                    style={{ ...typography.displayXL, color: palette.sauge600 }}
                  >
                    {count}
                  </span>
                  <div>
                    <strong style={typography.headingM}>{title}</strong>
                    <p className="lp-text">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="lp-plan-included">
              Avec la signature au doigt et le partage en story.
            </p>
          </div>
          <div
            className="lp-plan"
            style={{ ...card, background: backdrops.pop('100% 0%') }}
          >
            <h3 aria-label={`${APP_NAME}+`} style={typography.displayM}>
              <AppName />+
            </h3>
            <ul className="lp-plan-prices">
              {prices.map(({ amount, period }) => (
                <li
                  key={amount}
                  style={{
                    backgroundColor: colors.surface.card,
                    border: outline.thin,
                    borderRadius: radii.regular,
                  }}
                >
                  <strong style={typography.displayM}>{amount}</strong>
                  <span style={{ fontWeight: 700 }}>{period}</span>
                </li>
              ))}
            </ul>
            <ul className="lp-plan-list">
              {plus.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="lp-plans-note">
          Prix et contenu prévus pour la sortie : ils peuvent encore changer.
        </p>
      </div>
    </section>
  );
}
