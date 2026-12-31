import { useState } from 'react';
import {
  colors,
  fonts,
  outline,
  palette,
  radii,
  shadows,
  typography,
} from '@signature/ui/theme/web';
import { fill, region, t } from '../i18n';
import { stars } from '../stars';
import { backdrops } from '../styles';
import Phone from './Phone';
import Polaroid from './Polaroid';

const contents = ['both', 'photo', 'signature'] as const;

const grounds = [
  { id: 'pop', fill: backdrops.pop(), text: palette.ink },
  { id: 'white', fill: palette.blanc, text: palette.ink },
  { id: 'black', fill: palette.ink, text: palette.blanc },
  {
    id: 'gradient',
    fill: `linear-gradient(160deg, ${palette.indigo}, ${palette.rose} 60%, ${palette.ambre})`,
    text: palette.blanc,
  },
  { id: 'night', fill: backdrops.night, text: palette.blanc },
] as const;

const star = stars.maya;

export default function Wallpaper() {
  const [content, setContent] = useState<(typeof contents)[number]>('both');
  const [groundId, setGroundId] =
    useState<(typeof grounds)[number]['id']>('pop');
  const [now] = useState(() => new Date());
  const ground = grounds.find(({ id }) => id === groundId) ?? grounds[0];

  return (
    <section id="fonds" className="lp-section lp-wallpaper">
      <div className="lp-wallpaper-phone">
        <Phone background={ground.fill}>
          <div
            style={{
              color: ground.text,
              fontWeight: 700,
              paddingTop: '20%',
              textAlign: 'center',
            }}
          >
            <p style={{ fontSize: '5.4cqw', lineHeight: 1.2 }}>
              {now.toLocaleDateString(region, {
                day: 'numeric',
                month: 'long',
                weekday: 'long',
              })}
            </p>
            <p
              style={{
                fontFamily: fonts.display,
                fontSize: '24cqw',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                lineHeight: 1,
              }}
            >
              {now.toLocaleTimeString(region, {
                hour: '2-digit',
                hourCycle: 'h23',
                minute: '2-digit',
              })}
            </p>
          </div>
          <Polaroid
            selfie={content === 'signature' ? undefined : star.selfie}
            signature={content === 'photo' ? undefined : star.signature}
            alt={fill(t.wallpaper.alt[content], { star: star.name })}
            style={{
              left: '14%',
              position: 'absolute',
              top: content === 'signature' ? '46%' : '35%',
              transform: 'rotate(-4deg)',
              width: '72%',
            }}
          />
        </Phone>
      </div>
      <div>
        <h2 style={typography.displayL}>{t.wallpaper.title}</h2>
        <p className="lp-lead">{t.wallpaper.lead}</p>
        <div
          role="group"
          aria-label={t.wallpaper.contents.label}
          className="lp-segments"
          style={{
            backgroundColor: colors.surface.card,
            border: outline.thin,
            borderRadius: radii.full,
          }}
        >
          {contents.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === content}
              onClick={() => setContent(id)}
              style={{
                backgroundColor:
                  id === content ? palette.sauge800 : 'transparent',
                border: 0,
                borderRadius: radii.full,
                color:
                  id === content ? colors.text.inverse : colors.text.primary,
                cursor: 'pointer',
                fontWeight: 700,
                minHeight: 48,
                padding: '0 8px',
              }}
            >
              {t.wallpaper.contents[id]}
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label={t.wallpaper.grounds.label}
          className="lp-swatches"
        >
          {grounds.map(({ id, fill: background }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === groundId}
              onClick={() => setGroundId(id)}
              style={{
                background: 'transparent',
                border: 0,
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              <span
                style={{
                  background,
                  border: `4px solid ${palette.blanc}`,
                  borderRadius: radii.full,
                  boxShadow:
                    id === groundId ? `0 0 0 4px ${palette.ink}` : shadows.card,
                  display: 'block',
                  height: 56,
                  margin: '4px auto 8px',
                  width: 56,
                }}
              />
              {t.wallpaper.grounds[id]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
