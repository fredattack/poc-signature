import React, { memo } from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
} from 'react-native-svg';
import { palette } from '@signature/ui/theme';
import { useUnit } from './native';

const { ink } = palette;
const SKIN = '#F2B48C';
const HAIR = '#5B3A29';
const CLOUDS = [
  [40, 120, 20],
  [110, 166, 27],
  [180, 120, 34],
  [250, 166, 25],
  [320, 120, 32],
  [380, 166, 23],
] as const;

/** The drawn selfie of the first screen: a fan and a star. */
export const DemoSelfie = memo(
  ({ width, height }: { width: number; height: number }) => {
    const unit = useUnit();
    return (
      <Svg
        width={width * unit}
        height={height * unit}
        viewBox="0 0 400 600"
        preserveAspectRatio="xMidYMid slice"
      >
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#7DD3FC" />
            <Stop offset="1" stopColor={palette.blanc} />
          </LinearGradient>
        </Defs>
        <Rect width={400} height={600} fill="url(#sky)" />
        {CLOUDS.map(([cx, cy, r]) => (
          <Circle key={cx} cx={cx} cy={cy} r={r} fill="#FFFFFF" opacity={0.6} />
        ))}
        <Path
          d="M0 330 Q200 270 400 330 V600 H0Z"
          fill={palette.sauge500}
          opacity={0.55}
        />
        <G
          transform="translate(275 315) rotate(9) scale(1.02)"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <Path
            d="M-36 90 L-46 300M36 90 L46 300M-90 6 Q-140 30 -150 70M92 4 Q138 -20 128 -84"
            fill="none"
            strokeWidth={13}
          />
          <Polygon
            points="0,-138 43.5,-59.9 131.2,-42.6 70.4,22.9 81.1,111.6 0,74 -81.1,111.6 -70.4,22.9 -131.2,-42.6 -43.5,-59.9"
            fill={palette.jaune}
            strokeWidth={12}
          />
          <Rect x={-66} y={-32} width={58} height={40} rx={15} fill={ink} />
          <Rect x={8} y={-32} width={58} height={40} rx={15} fill={ink} />
          <Path d="M-10 -20h20" strokeWidth={9} />
          <Path
            d="M-54 -20l14 0M20 -20l14 0"
            stroke={palette.blanc}
            strokeWidth={7}
          />
          <Path d="M-30 28 Q0 76 30 28Z" fill={palette.blanc} strokeWidth={8} />
        </G>
        <G
          stroke={ink}
          strokeWidth={10}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <Path
            d="M-30 620 Q-20 470 60 455 L170 455 Q240 470 246 620Z"
            fill={palette.indigo}
          />
          <Path d="M96 400h42v62q-21 20-42 0z" fill={SKIN} />
          <Path
            d="M40 330 Q22 210 116 206 Q214 204 196 330 Q200 372 186 392 L46 392 Q34 370 40 330Z"
            fill={HAIR}
          />
          <Path
            d="M58 318 Q58 246 118 246 Q178 246 178 318 Q178 420 118 420 Q58 420 58 318Z"
            fill={SKIN}
          />
          <Path
            d="M54 312 Q60 232 128 236 Q180 240 182 306 Q140 300 116 268 Q96 304 54 312Z"
            fill={HAIR}
          />
          <Path
            d="M84 332q10-13 20 0M132 332q10-13 20 0"
            fill="none"
            strokeWidth={8}
          />
          <Path
            d="M86 364 Q118 408 150 364Z"
            fill={palette.blanc}
            strokeWidth={7}
          />
          <Path d="M10 600 Q-10 540 30 500" fill="none" />
        </G>
        <Circle cx={76} cy={358} r={10} fill={palette.rose} opacity={0.45} />
        <Circle cx={160} cy={358} r={10} fill={palette.rose} opacity={0.45} />
      </Svg>
    );
  }
);
DemoSelfie.displayName = 'DemoSelfie';
