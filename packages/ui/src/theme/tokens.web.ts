/**
 * SignatureApp design tokens for the web apps: the shared foundations, plus
 * fonts, type scale and shadows as CSS values.
 * Load `global.css` from this folder as well: it declares the font files.
 */
import {
  breakpoints,
  colors,
  contour,
  darkModeAdjustments,
  layout,
  motion,
  palette,
  radii,
  spacing,
  tilt,
} from './foundations';

export * from './foundations';

export const fonts = {
  text: "'Inter', system-ui, sans-serif",
  display: "'Inter Display', 'Inter', system-ui, sans-serif",
} as const;

/** Type scale of docs/02-UX-UI/tokens.json. Spread a token into a style. */
export const typography = {
  /** titre-geant, scaled down on small screens */
  displayXL: {
    fontFamily: fonts.display,
    fontSize: 'clamp(44px, 9vw, 80px)',
    fontWeight: 900,
    letterSpacing: '-0.045em',
    lineHeight: 1,
    wordSpacing: '0.09em',
  },
  /** titre-1, scaled down on small screens */
  displayL: {
    fontFamily: fonts.display,
    fontSize: 'clamp(38px, 7vw, 56px)',
    fontWeight: 900,
    letterSpacing: '-0.045em',
    lineHeight: 1,
    wordSpacing: '0.09em',
  },
  /** titre-2 */
  displayM: {
    fontFamily: fonts.display,
    fontSize: 36,
    fontWeight: 900,
    letterSpacing: '-0.045em',
    lineHeight: 1,
    wordSpacing: '0.09em',
  },
  /** titre-3 */
  headingL: {
    fontFamily: fonts.display,
    fontSize: 24,
    fontWeight: 900,
    letterSpacing: '-0.03em',
    lineHeight: 1.05,
  },
  /** ecran-titre */
  headingM: {
    fontFamily: fonts.display,
    fontSize: 20,
    fontWeight: 800,
    letterSpacing: '-0.03em',
    lineHeight: 1.2,
  },
  /** bouton: 19px bold is the minimum for white text on rose */
  button: {
    fontFamily: fonts.text,
    fontSize: 19,
    fontWeight: 700,
    lineHeight: 1.2,
  },
  /** corps */
  body: {
    fontFamily: fonts.text,
    fontSize: 16,
    fontWeight: 400,
    lineHeight: 1.5,
  },
  /** legende */
  caption: {
    fontFamily: fonts.text,
    fontSize: 13,
    fontWeight: 600,
    lineHeight: 1.4,
  },
} as const;

export type TypographyScale = keyof typeof typography;

export const shadows = {
  /** ombre-carte */
  card: '0 8px 14px rgba(56, 62, 32, 0.28)',
  /** ombre-objet */
  object: '0 16px 30px rgba(30, 34, 15, 0.38)',
} as const;

/** CSS border values for the ink outline that signs the style. */
export const outline = {
  thin: `${contour.thin}px solid ${colors.border.contour}`,
  thick: `${contour.thick}px solid ${colors.border.contour}`,
} as const;

export const tokens = {
  palette,
  fonts,
  colors,
  typography,
  spacing,
  radii,
  contour,
  outline,
  tilt,
  shadows,
  motion,
  layout,
  breakpoints,
  darkModeAdjustments,
};

export type Tokens = typeof tokens;
