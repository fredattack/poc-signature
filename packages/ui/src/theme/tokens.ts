import { Platform } from 'react-native';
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

/**
 * SignatureApp design tokens for the mobile app: the shared foundations, plus
 * fonts, type scale and shadows in their React Native form.
 * Values come from docs/02-UX-UI/tokens.json, rules from docs/02-UX-UI/README.md.
 */
export * from './foundations';

/**
 * One family per weight. Always set `fontFamily` and never `fontWeight`:
 * Android and iOS do not pick a custom font file from a weight.
 */
export const fonts = {
  regular: 'Inter-Regular',
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
  displayExtraBold: 'InterDisplay-ExtraBold',
  displayBlack: 'InterDisplay-Black',
  /** Handwriting of the examples, never for reading text. */
  handwriting: 'MrDafoe',
} as const;

export type FontFamily = (typeof fonts)[keyof typeof fonts];

type TypographyToken = {
  fontFamily: FontFamily;
  fontSize: number;
  lineHeight: number;
  tracking: number;
  letterSpacing: number;
};

const createTypographyToken = (
  fontSize: number,
  lineHeight: number,
  fontFamily: FontFamily,
  trackingPercent: number
): TypographyToken => ({
  fontFamily,
  fontSize,
  lineHeight,
  tracking: trackingPercent,
  letterSpacing: parseFloat((fontSize * (trackingPercent / 100)).toFixed(2)),
});

/**
 * Title line heights are looser than in tokens.json (0.92 to 1.05):
 * React Native clips accents and descenders below the font's own height.
 * Large titles use -3% tracking instead of -4.5%: the design system pairs the
 * tighter value with extra word spacing, which React Native does not support.
 */
export const typography = {
  /** titre-1 */
  displayL: createTypographyToken(56, 60, fonts.displayBlack, -3),
  /** titre-2 */
  displayM: createTypographyToken(36, 40, fonts.displayBlack, -3),
  /** titre-3 */
  headingL: createTypographyToken(24, 30, fonts.displayBlack, -3),
  /** ecran-titre */
  headingM: createTypographyToken(20, 26, fonts.displayExtraBold, -3),
  /** bouton */
  headingS: createTypographyToken(19, 24, fonts.bold, 0),
  button: createTypographyToken(19, 24, fonts.bold, 0),
  /** corps */
  bodyL: createTypographyToken(16, 24, fonts.regular, 0),
  body: createTypographyToken(16, 24, fonts.regular, 0),
  /** legende */
  caption: createTypographyToken(13, 18, fonts.semibold, 0),
  legal: createTypographyToken(13, 18, fonts.regular, 0),
} as const;

export type TypographyScale = keyof typeof typography;

const androidShadowOpacityFix = Platform.select({
  android: 0,
  default: undefined,
});

export const elevation = {
  level0: {
    shadowColor: '#383E20',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: androidShadowOpacityFix ?? 0,
    shadowRadius: 0,
    elevation: 0,
  },
  level1: {
    shadowColor: '#383E20',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: androidShadowOpacityFix ?? 0.16,
    shadowRadius: 4,
    elevation: 2,
  },
  /** ombre-carte */
  level2: {
    shadowColor: '#383E20',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: androidShadowOpacityFix ?? 0.28,
    shadowRadius: 14,
    elevation: 4,
  },
  /** ombre-objet */
  level3: {
    shadowColor: '#1E220F',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: androidShadowOpacityFix ?? 0.38,
    shadowRadius: 30,
    elevation: 8,
  },
  level4: {
    shadowColor: '#1E220F',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: androidShadowOpacityFix ?? 0.38,
    shadowRadius: 30,
    elevation: 12,
  },
} as const;

export type ElevationLevel = keyof typeof elevation;

export const tokens = {
  palette,
  fonts,
  colors,
  typography,
  spacing,
  radii,
  contour,
  tilt,
  elevation,
  motion,
  layout,
  breakpoints,
  darkModeAdjustments,
};

export type Tokens = typeof tokens;
