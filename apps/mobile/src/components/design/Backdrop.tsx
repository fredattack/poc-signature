import React, { memo, useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { palette } from '@signature/ui/theme';
import { useUnit } from './native';

const RAYS = {
  sage: [palette.saugeRayon, palette.sauge500],
  yellow: [palette.jauneClair, palette.jaune],
  pink: [palette.roseClair, palette.rose],
} as const;

const RAY_ANGLE = Math.PI / 18;

export type BackdropName = keyof typeof RAYS | 'night' | 'gradient';

const isRays = (name: string): name is keyof typeof RAYS => name in RAYS;

/** Every other ray, from the centre to beyond the corners. */
const raysPath = (width: number, height: number, center: number): string => {
  const [x, y, radius] = [width / 2, height * center, width + height];
  const corner = (index: number) =>
    `${x + radius * Math.sin(index * RAY_ANGLE)} ${y - radius * Math.cos(index * RAY_ANGLE)}`;
  return Array.from(
    { length: 18 },
    (_, index) => `M${x} ${y}L${corner(index * 2)}L${corner(index * 2 + 1)}Z`
  ).join('');
};

interface BackdropProps {
  name: BackdropName | (string & NonNullable<unknown>);
  width: number;
  height: number;
  center?: number;
}

/** Fills its parent: rays, night, gradient, or a plain colour. */
export const Backdrop = memo(
  ({ name, width, height, center = 0.38 }: BackdropProps) => {
    const id = useId();
    const unit = useUnit();
    const fill = isRays(name)
      ? RAYS[name][1]
      : name === 'night' || name === 'gradient'
        ? `url(#${id})`
        : name;
    return (
      <Svg
        width={width * unit}
        height={height * unit}
        viewBox={`0 0 ${width} ${height}`}
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          {name === 'night' && (
            <RadialGradient
              id={id}
              gradientUnits="userSpaceOnUse"
              cx={width / 2}
              cy={height * center}
              r={height * 0.7}
            >
              <Stop offset="0" stopColor={palette.violet} />
              <Stop offset="0.45" stopColor={palette.encreSignature} />
              <Stop offset="1" stopColor={palette.nuit} />
            </RadialGradient>
          )}
          {name === 'gradient' && (
            <LinearGradient id={id} x1="0.3" y1="0" x2="0.7" y2="1">
              <Stop offset="0" stopColor={palette.indigo} />
              <Stop offset="0.6" stopColor={palette.rose} />
              <Stop offset="1" stopColor={palette.ambre} />
            </LinearGradient>
          )}
        </Defs>
        <Rect width={width} height={height} fill={fill} />
        {isRays(name) && (
          <Path d={raysPath(width, height, center)} fill={RAYS[name][0]} />
        )}
      </Svg>
    );
  }
);
Backdrop.displayName = 'Backdrop';
