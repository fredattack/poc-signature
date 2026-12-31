import { CheckCircle, MapPin, Star } from '@phosphor-icons/react';
import { colors, outline, palette, typography } from '@signature/ui/theme/web';
import { fill, t } from '../i18n';
import { stars } from '../stars';
import { backdrops, outlined } from '../styles';
import Phone from './Phone';
import Polaroid from './Polaroid';

const star = stars.maya;

/** The app is drawn on a 390 px wide screen. */
const px = (size: number) => `${size / 3.9}cqw`;

const field = {
  alignItems: 'center',
  borderRadius: px(16),
  display: 'flex',
  fontWeight: 700,
  gap: px(8),
  height: px(54),
  padding: `0 ${px(12)}`,
  whiteSpace: 'nowrap',
} as const;

/** What the fan sees once the star has signed: the selfie is already kept. */
export default function Signed() {
  return (
    <section className="lp-section lp-signed">
      <div className="lp-signed-text">
        <h2 style={typography.displayL}>{t.signed.title}</h2>
        <p className="lp-lead">{t.signed.lead}</p>
        <p className="lp-text">{t.signed.private}</p>
      </div>
      <div className="lp-signed-phone">
        <Phone background={backdrops.pop('50% 40%')}>
          <p
            className="lp-signed-title"
            style={{
              ...outlined,
              fontSize: px(48),
            }}
          >
            {t.signed.done}
          </p>
          <Polaroid
            selfie={star.selfie}
            signature={star.signature}
            alt={fill(t.wall.selfieBy, { star: star.name })}
            style={{
              left: '25%',
              position: 'absolute',
              top: '15.5%',
              transform: 'rotate(-3deg)',
              width: '50%',
            }}
          />
          <p
            className="lp-signed-kept"
            style={{
              backgroundColor: palette.blanc,
              border: outline.thin,
              fontSize: px(16),
              gap: px(8),
              padding: `${px(6)} ${px(15)} ${px(6)} ${px(11)}`,
            }}
          >
            <CheckCircle size={px(22)} weight="bold" aria-hidden="true" />
            {t.signed.title}
          </p>
          <div
            className="lp-signed-sheet"
            style={{
              backgroundColor: palette.blanc,
              border: outline.thick,
              borderRadius: px(30),
              fontSize: px(16),
              gap: px(10),
              padding: `${px(22)} ${px(22)} 0`,
            }}
          >
            <span style={{ ...field, border: outline.thin, flex: 1.25 }}>
              <Star size={px(22)} weight="bold" aria-hidden="true" />
              {star.name}
            </span>
            <span
              style={{
                ...field,
                backgroundColor: palette.sauge100,
                color: colors.text.primary,
                flex: 1,
              }}
            >
              <MapPin size={px(22)} weight="bold" aria-hidden="true" />
              {t.signed.city}
            </span>
            <span
              style={{
                backgroundColor: palette.rose,
                borderRadius: 999,
                color: colors.text.onDark,
                flexBasis: '100%',
                fontSize: px(20),
                fontWeight: 700,
                lineHeight: px(60),
                textAlign: 'center',
              }}
            >
              {t.signed.seeWall}
            </span>
          </div>
        </Phone>
      </div>
    </section>
  );
}
