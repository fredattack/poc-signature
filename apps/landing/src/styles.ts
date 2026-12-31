import type { CSSProperties } from 'react';
import { colors, fonts, palette } from '@signature/ui/theme/web';

const rays = (light: string, dark: string, center: string) =>
  `repeating-conic-gradient(from 0deg at ${center}, ${light} 0 10deg, ${dark} 10deg 20deg)`;

/** The backgrounds of the app screens. */
export const backdrops = {
  pop: (center = '50% 50%') => rays('#FCD34D', palette.jaune, center),
  sauge: (center = '50% 50%') => rays('#97A66A', palette.sauge500, center),
  night: `radial-gradient(circle at 50% 38%, ${palette.violet} 0, ${palette.encreSignature} 45%, ${palette.nuit} 100%)`,
};

/** White letters with a thick ink outline, tilted like a sticker. */
export const outlined: CSSProperties = {
  color: colors.text.inverse,
  fontFamily: fonts.display,
  fontWeight: 900,
  letterSpacing: '-0.045em',
  lineHeight: 1.04,
  paintOrder: 'stroke fill',
  WebkitTextStroke: `0.17em ${colors.border.contour}`,
  wordSpacing: '0.09em',
};

/** Keeps a signature readable on any photo. */
export const signatureHalo =
  'drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff) drop-shadow(0 0 3px #fff)';
