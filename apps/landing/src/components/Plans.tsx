import {
  colors,
  outline,
  palette,
  radii,
  shadows,
  typography,
} from '@signature/ui/theme/web';
import { APP_NAME } from '../brand';
import { region, t } from '../i18n';
import { backdrops } from '../styles';
import AppName from './AppName';

const free = [
  { count: 1, ...t.plans.withoutAccount },
  { count: 3, ...t.plans.withAccount },
];

const euros = new Intl.NumberFormat(region, {
  currency: 'EUR',
  style: 'currency',
});

const prices = [
  { amount: euros.format(14.99), period: t.plans.perYear },
  { amount: euros.format(29.99), period: t.plans.forLife },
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
          {t.plans.title}
        </h2>
        <div className="lp-plans">
          <div
            className="lp-plan"
            style={{ ...card, backgroundColor: colors.surface.card }}
          >
            <h3 style={typography.displayM}>{t.plans.free}</h3>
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
              {t.plans.included}
              <br />
              {t.plans.ads}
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
              {Object.values(t.plans.plus).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="lp-plans-note">{t.plans.note}</p>
      </div>
    </section>
  );
}
