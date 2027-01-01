import React from 'react';
import { G, Path, Polygon, Svg } from 'react-native-svg';
import { palette } from '@signature/ui/theme';
import { APP_NAME } from '@/constants/app';
import { useUnit } from './native';

// The drawn logo, from the vector files of the brand
const SIGN = [
  'M85.5 4.0C131.8 4.0 162.3 -18.9 162.3 -51.7C162.3 -74.9 147.1 -88.2 114.6 -93.6L81.4 -99.2C72.2 -100.8 67.1 -104.3 67.1 -109.1C67.1 -114.8 73.4 -119.1 84.7 -119.1C95.9 -119.1 104.6 -112.2 104.9 -103.3H158.2C157.3 -136.8 129.1 -157.8 82.3 -157.8C36.0 -157.8 8.8 -137.8 8.8 -105.9C8.8 -80.9 25.5 -64.9 56.5 -59.9L85.5 -55.2C97.3 -53.3 102.8 -50.0 102.8 -45.0C102.8 -39.0 96.2 -35.0 84.7 -35.0C72.1 -35.0 64.3 -41.3 63.0 -50.5H5.3C8.3 -17.9 39.6 4.0 85.5 4.0Z',
  'M171.2 0.0H229.8V-154.7H171.2Z',
  'M325.9 63.3C378.2 63.3 408.3 40.7 408.3 -11.1V-154.7H350.0V-133.9H349.8C340.6 -149.3 326.4 -158.2 306.3 -158.2C267.5 -158.2 240.1 -125.0 240.1 -79.4C240.1 -34.7 266.3 -2.3 306.9 -2.3C327.1 -2.3 342.8 -10.3 350.0 -28.6H350.1V-4.7C350.1 14.1 342.2 23.1 325.9 23.1C313.2 23.1 305.1 18.0 303.1 10.5H247.7C252.6 40.1 274.4 63.3 325.9 63.3ZM324.3 -47.2C308.4 -47.2 299.3 -60.2 299.3 -80.6C299.3 -100.8 308.4 -113.7 324.3 -113.7C340.3 -113.7 351.7 -100.8 351.7 -80.6C351.7 -60.2 340.3 -47.2 324.3 -47.2Z',
  'M483.1 -82.0C483.1 -99.9 490.8 -108.7 504.6 -108.7C518.4 -108.7 526.1 -99.9 526.1 -84.4V0.0H584.7V-97.6C584.7 -134.8 567.0 -158.2 532.6 -158.2C508.3 -158.2 492.6 -146.6 482.3 -128.9V-154.7H424.5V0.0H483.1Z',
];
const IDOL = [
  'M603.3 0.0H741.3V-46.5H706.1V-171.8H741.3V-218.3H603.3V-171.8H638.6V-46.5H603.3Z',
  'M831.4 3.5C851.9 3.5 867.5 -5.9 874.6 -24.0H874.7V0.0H932.7V-218.3H874.1V-134.5H874.0C864.2 -150.7 850.8 -158.2 830.8 -158.2C791.9 -158.2 764.6 -125.0 764.6 -77.6C764.6 -28.4 790.8 3.5 831.4 3.5ZM848.8 -42.5C832.8 -42.5 823.7 -56.2 823.7 -77.6C823.7 -98.9 832.8 -112.5 848.8 -112.5C864.8 -112.5 876.2 -98.9 876.2 -77.6C876.2 -56.2 864.8 -42.5 848.8 -42.5Z',
  'M1027.4 3.5C1077.8 3.5 1111.8 -27.8 1111.8 -77.3C1111.8 -126.7 1077.8 -158.2 1027.4 -158.2C977.2 -158.2 943.1 -126.7 943.1 -77.3C943.1 -27.7 977.2 3.5 1027.4 3.5ZM1027.4 -42.2C1013.5 -42.2 1002.2 -54.1 1002.2 -77.3C1002.2 -100.6 1013.5 -112.5 1027.4 -112.5C1041.3 -112.5 1052.6 -100.6 1052.6 -77.3C1052.6 -54.1 1041.3 -42.2 1027.4 -42.2Z',
  'M1180.7 -218.3H1122.1V0.0H1180.7Z',
];
const STAR =
  '0,-138 43.5,-59.9 131.2,-42.6 70.4,22.9 81.1,111.6 0,74 -81.1,111.6 -70.4,22.9 -131.2,-42.6 -43.5,-59.9';

const PLUS = 'M1212 -100H1278V-166H1326V-100H1392V-52H1326V14H1278V-52H1212Z';
const HEIGHT = 430;

interface LogoProps {
  height: number;
  /** On a coloured background, the letters are light and outlined. */
  outlined?: boolean;
  /** signIdol+ */
  hasPlus?: boolean;
}

export const Logo = ({
  height,
  outlined = false,
  hasPlus = false,
}: LogoProps) => {
  const unit = useUnit();
  const width = hasPlus ? 1470 : 1273;
  return (
    <Svg
      width={((height * width) / HEIGHT) * unit}
      height={height * unit}
      viewBox={`0 0 ${width} ${HEIGHT}`}
      accessible
      accessibilityRole="image"
      accessibilityLabel={hasPlus ? `${APP_NAME}+` : APP_NAME}
    >
      <G transform="translate(40, 310)">
        {outlined && (
          <G
            fill={palette.ink}
            stroke={palette.ink}
            strokeWidth={34}
            strokeLinejoin="round"
          >
            {[...SIGN, ...IDOL].map((d) => (
              <Path key={d} d={d} />
            ))}
            <Star strokeWidth={116} />
          </G>
        )}
        {SIGN.map((d) => (
          <Path key={d} d={d} fill={outlined ? palette.blanc : palette.ink} />
        ))}
        {IDOL.map((d) => (
          <Path key={d} d={d} fill={outlined ? palette.jaune : palette.rose} />
        ))}
        {hasPlus && <Path d={PLUS} fill={palette.ink} />}
        <G fill={palette.jaune}>
          <Star />
        </G>
      </G>
    </Svg>
  );
};

const Star = ({ strokeWidth }: { strokeWidth?: number }) => (
  <G transform="translate(200.47, -220.5) rotate(-8) scale(0.294)">
    <Polygon points={STAR} strokeWidth={strokeWidth} />
  </G>
);
