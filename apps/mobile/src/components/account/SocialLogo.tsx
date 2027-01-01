import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { useUnit } from '@/components/design/native';
import type { SocialLogin } from '@/constants/app';

/** The colours and the shapes belong to the brands: never change them. */
const LOGOS: Record<
  SocialLogin,
  { box: string; paths: { d: string; fill: string; move?: string }[] }
> = {
  google: {
    box: '0 0 48 48',
    paths: [
      {
        fill: '#EA4335',
        d: 'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z',
      },
      {
        fill: '#4285F4',
        d: 'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z',
      },
      {
        fill: '#FBBC05',
        d: 'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z',
      },
      {
        fill: '#34A853',
        d: 'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z',
      },
    ],
  },
  facebook: {
    box: '0 0 24 24.1',
    paths: [
      {
        fill: '#1877F2',
        d: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
      },
    ],
  },
  tiktok: {
    box: '4 4 248 248',
    paths: ['#25F4EE', '#FE2C55', '#000000'].map((fill, index) => ({
      fill,
      move: ['translate(-9 -7)', 'translate(9 7)', undefined][index],
      d: 'M232 80v40a8 8 0 0 1-8 8 103.25 103.25 0 0 1-48-11.71V156a76 76 0 0 1-152 0c0-36.9 26.91-69.52 62.6-75.88A8 8 0 0 1 96 88v42.69a8 8 0 0 1-4.57 7.23A20 20 0 1 0 120 156V24a8 8 0 0 1 8-8h40a8 8 0 0 1 8 8 48.05 48.05 0 0 0 48 48 8 8 0 0 1 8 8',
    })),
  },
};

export const SocialLogo = ({
  name,
  size,
}: {
  name: SocialLogin;
  size: number;
}) => {
  const side = size * useUnit();
  const { box, paths } = LOGOS[name];
  return (
    <Svg width={side} height={side} viewBox={box}>
      {paths.map(({ d, fill, move }) => (
        <Path key={fill} d={d} fill={fill} transform={move} />
      ))}
    </Svg>
  );
};
