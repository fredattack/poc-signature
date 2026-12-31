import { colors, outline, palette } from '@signature/ui/theme/web';
import { fill, rich, t } from '../i18n';
import { stars, type Star } from '../stars';
import { backdrops, outlined } from '../styles';
import Polaroid from './Polaroid';

const wall: { star: Star; tilt: number; tape: string }[] = [
  { star: stars.leo, tilt: -4, tape: palette.jaune },
  { star: stars.maya, tilt: 5, tape: '#6EE7B7' },
  { star: stars.kiko, tilt: -3, tape: '#F472B6' },
  { star: stars.zoe, tilt: 4, tape: '#A5B4FC' },
  { star: stars.tom, tilt: -5, tape: palette.jaune },
];

export default function StarWall() {
  return (
    <section
      id="mur"
      className="lp-wall sa-on-dark"
      style={{
        background: backdrops.night,
        borderBottom: outline.thick,
        borderTop: outline.thick,
        color: colors.text.inverse,
      }}
    >
      <div className="lp-wall-text">
        <h2
          style={{
            ...outlined,
            fontSize: 'clamp(46px, 6.4vw, 84px)',
            transform: 'rotate(-3deg)',
          }}
        >
          {rich(t.wall.title, { color: palette.jaune })}
        </h2>
        <p className="lp-lead">{t.wall.lead}</p>
      </div>
      <ul className="lp-wall-photos">
        {wall.map(({ star, tilt, tape }) => (
          <li key={star.name} style={{ transform: `rotate(${tilt}deg)` }}>
            <span
              aria-hidden="true"
              className="lp-tape"
              style={{ backgroundColor: tape }}
            />
            <Polaroid
              selfie={star.selfie}
              signature={star.signature}
              alt={fill(star.selfie ? t.wall.selfieBy : t.wall.signatureBy, {
                star: star.name,
              })}
              caption={
                <span className="lp-caption">
                  <strong>{star.name}</strong> {star.met}
                </span>
              }
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
