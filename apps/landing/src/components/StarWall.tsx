import { colors, outline, palette } from '@signature/ui/theme/web';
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
          Ton mur <span style={{ color: palette.jaune }}>de stars</span>
        </h2>
        <p className="lp-lead">
          Concert, stade, convention : chaque rencontre y trouve sa place, avec
          son nom et sa date. Et pour faire des jaloux, tu la partages en story.
        </p>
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
              alt={
                star.selfie
                  ? `Selfie signé par ${star.name}`
                  : `Signature de ${star.name}, sans photo`
              }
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
