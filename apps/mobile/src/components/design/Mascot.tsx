import React, { memo } from 'react';
import Svg, { Circle, G, Path, Polygon, Rect } from 'react-native-svg';
import type { PlaceType } from '@signature/shared/types';
import { palette } from '@signature/ui/theme';
import { useUnit } from './native';

const { ink } = palette;
const STAR =
  '0,-138 43.5,-59.9 131.2,-42.6 70.4,22.9 81.1,111.6 0,74 -81.1,111.6 -70.4,22.9 -131.2,-42.6 -43.5,-59.9';

const COLORS: Record<PlaceType, string> = {
  concert: palette.indigoClair,
  stadium: palette.jaune,
  convention: palette.menthe,
  other: palette.jaune,
};

const round = {
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const Glasses = () => (
  <>
    <Rect x={-66} y={-32} width={58} height={40} rx={15} fill={ink} />
    <Rect x={8} y={-32} width={58} height={40} rx={15} fill={ink} />
    <Path d="M-10 -20h20" stroke={ink} strokeWidth={9} />
    <Path
      d="M-54 -20l14 0M20 -20l14 0"
      stroke={palette.blanc}
      strokeWidth={7}
      {...round}
    />
  </>
);

interface MascotProps {
  size: number;
  /** Dressed for a kind of place. */
  scene?: PlaceType;
}

/** The star with dark glasses. */
export const Mascot = memo(({ size, scene = 'other' }: MascotProps) => {
  const side = size * useUnit();
  return (
    <Svg width={side} height={side} viewBox="-200 -200 400 400">
      {scene === 'convention' && (
        <Path
          d="M-60 62 Q-150 130 -130 190 L-20 110z"
          fill="#C77B6B"
          stroke={ink}
          strokeWidth={9}
          {...round}
        />
      )}
      <Path
        d="M-36 90 L-44 176 h-24M36 90 L44 176 h24M-90 6 Q-150 30 -160 -34M90 6 Q150 30 164 -30"
        fill="none"
        stroke={ink}
        strokeWidth={13}
        {...round}
      />
      <Polygon
        points={STAR}
        fill={COLORS[scene]}
        stroke={ink}
        strokeWidth={13}
        {...round}
      />
      {scene === 'stadium' && (
        <Rect
          x={-74}
          y={-78}
          width={148}
          height={20}
          rx={9}
          fill={palette.blanc}
          stroke={ink}
          strokeWidth={7}
        />
      )}
      <Glasses />
      <Path
        d={scene === 'other' ? 'M-30 30 Q0 78 30 30 Z' : 'M-26 34 Q0 60 26 34'}
        fill={scene === 'other' ? palette.blanc : 'none'}
        stroke={ink}
        strokeWidth={9}
        {...round}
      />
      {scene === 'concert' && (
        <G transform="translate(160 -60) rotate(25)">
          <Rect x={-11} y={0} width={22} height={74} rx={9} fill={ink} />
          <Circle r={28} fill="#D4D4D4" stroke={ink} strokeWidth={8} />
        </G>
      )}
      {scene === 'stadium' && (
        <G transform="translate(120 150)">
          <Circle r={34} fill={palette.blanc} stroke={ink} strokeWidth={8} />
          <Path d="M0-14l14 10-5 16h-18l-5-16z" fill={ink} />
        </G>
      )}
      {scene === 'convention' && (
        <Path
          d="M0 -156l12 22-24 0z"
          fill={palette.rose}
          stroke={ink}
          strokeWidth={7}
          {...round}
        />
      )}
    </Svg>
  );
});
Mascot.displayName = 'Mascot';
