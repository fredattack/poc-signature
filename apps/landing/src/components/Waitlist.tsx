import {
  colors,
  outline,
  palette,
  radii,
  typography,
} from '@signature/ui/theme/web';
import joy from '@signature/ui/assets/mascotte-joie.svg';
import { rich, t } from '../i18n';
import { backdrops, outlined } from '../styles';
import { isWaitlistOpen } from '../waitlist';
import WaitlistForm from './WaitlistForm';

export default function Waitlist() {
  return (
    <section
      id="liste-attente"
      className="lp-waitlist"
      style={{
        background: backdrops.sauge('50% 30%'),
        borderTop: outline.thick,
      }}
    >
      <img src={joy} alt="" width={220} height={220} />
      <h2
        style={{
          ...outlined,
          fontSize: 'clamp(42px, 6.4vw, 84px)',
          transform: 'rotate(-2deg)',
        }}
      >
        {rich(t.waitlist.title, { color: palette.jaune })}
      </h2>
      <p style={{ ...typography.button, lineHeight: 1.45 }}>
        {rich(t.waitlist.text)}
        {isWaitlistOpen && ` ${t.waitlist.invite}`}
      </p>
      {isWaitlistOpen ? (
        <WaitlistForm />
      ) : (
        <span
          style={{
            ...typography.displayM,
            backgroundColor: colors.brand.highlight,
            border: outline.thick,
            borderRadius: radii.mild,
            padding: '12px 24px',
            transform: 'rotate(-4deg)',
          }}
        >
          {t.waitlist.soon}
        </span>
      )}
    </section>
  );
}
