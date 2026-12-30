import { Platform } from 'react-native';

/**
 * SignatureApp design tokens: the single source of truth for the app's style.
 * Values come from docs/02-UX-UI/tokens.json, rules from docs/02-UX-UI/README.md.
 */

/** Raw palette. Names match docs/02-UX-UI/tokens.json. */
export const palette = {
  ink: '#2C2C2C',
  blanc: '#FFFFFF',
  creme: '#FAF7F3',
  sauge100: '#E3E8D9',
  sauge200: '#C7D1B3',
  sauge500: '#8A9A5B',
  sauge600: '#6B7A3F',
  sauge800: '#383E20',
  beige: '#D4C5B1',
  eau: '#A8C3BC',
  rose: '#EC4899',
  jaune: '#FBBF24',
  ambre: '#F59E0B',
  indigo: '#6366F1',
  violet: '#7C3AED',
  nuit: '#1E1B4B',
  encreSignature: '#4C1D95',
  gris: '#737373',
} as const;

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

export const colors = {
  brand: {
    primary: palette.sauge600,
    primaryTint: palette.sauge500,
    primaryShade: palette.sauge800,
    secondary: palette.beige,
    accent: palette.eau,
    /** Main action of a screen: one per screen, never a secondary button. */
    action: palette.rose,
    highlight: palette.jaune,
  },
  surface: {
    background: palette.creme,
    backgroundTint: palette.sauge100,
    backgroundShade: palette.sauge200,
    backgroundDark: palette.ink,
    backgroundDarkTint: palette.sauge800,
    backgroundDarkShade: palette.nuit,
    card: palette.blanc,
    cardDark: palette.sauge800,
    /** Selected row or card. */
    selected: palette.sauge100,
  },
  text: {
    primary: palette.ink,
    secondary: palette.sauge800,
    tertiary: palette.gris,
    inverse: palette.blanc,
    inverseSecondary: palette.sauge200,
    inverseTertiary: palette.sauge200,
    /** On eau, ambre, jaune and beige, in both modes. */
    onLight: palette.ink,
    /** On rose, indigo and feedback colours, in both modes. */
    onDark: palette.blanc,
  },
  border: {
    /** The ink outline that signs the style. */
    contour: palette.ink,
    /** Hairlines inside a component. */
    subtle: 'rgba(44, 44, 44, 0.16)',
  },
  feedback: {
    success: palette.sauge600,
    warning: palette.ambre,
    // The design system defines no error colour: this one is kept from the
    // previous charter, in its darker shade so that white text stays readable.
    critical: '#A95C3F',
    info: palette.eau,
  },
  overlay: {
    light: 'rgba(44, 44, 44, 0.16)',
    medium: 'rgba(44, 44, 44, 0.48)',
    dark: 'rgba(44, 44, 44, 0.64)',
  },
  signature: {
    strokeBlack: '#000000',
    strokeBlue: '#2563EB',
    strokeRed: '#DC2626',
    strokeWhite: '#FFFFFF',
    strokeSage: '#8A9A5B',
    backgroundPearl: '#F2F4ED',
    backgroundWhite: '#FFFFFF',
    backgroundSage: '#8A9A5B',
    backgroundBeige: '#D4C5B1',
    backgroundLightBlue: '#A8C5DA',
    backgroundBlack: '#000000',
  },
  templates: {
    neutralBlack: '#000000',
    neutralWhite: '#FFFFFF',
    modernPurple: '#6366F1',
    modernPink: '#EC4899',
    colorfulAmber: '#F59E0B',
    colorfulSlate: '#111827',
    darkModeSlate: '#111827',
    darkModeText: '#F9FAFB',
    darkModeAccent: '#818CF8',
    luxuryBackground: '#1F2937',
    luxuryText: '#D97706',
    luxuryAccent: '#FBBF24',
    neonText: '#A855F7',
    gradientViolet: '#7C3AED',
    oceanDeep: '#0C4A6E',
    oceanBright: '#06B6D4',
    sunsetOrange: '#EA580C',
    sunsetRed: '#DC2626',
    sunsetPurple: '#A21CAF',
    forestDeep: '#064E3B',
    forestAccent: '#10B981',
    roseBackground: '#FFF7ED',
    roseText: '#9F1239',
    roseAccent: '#F472B6',
    midnightBackground: '#1E293B',
    midnightText: '#E0F2FE',
    midnightAccent: '#0EA5E9',
    auroraGreen: '#10B981',
    auroraBlue: '#3B82F6',
    auroraPurple: '#8B5CF6',
    cosmicDeep: '#4C1D95',
    vintageBackground: '#FEF3C7',
    vintageText: '#78350F',
    vintageAccent: '#B45309',
  },
  premium: {
    midnight: '#1a1a2e',
    roseGold: '#b76e79',
    emerald: '#2d6a4f',
    lavender: '#9d84b7',
  },
} as const;

export type BrandColor = keyof typeof colors.brand;
export type SurfaceColor = keyof typeof colors.surface;
export type TextColor = keyof typeof colors.text;
export type FeedbackColor = keyof typeof colors.feedback;

export const spacing = {
  xxs: 2,
  micro: 4,
  xs: 8,
  sm: 16,
  md: 24,
  lg: 32,
  xl: 48,
  xxl: 64,
} as const;

export type SpacingToken = keyof typeof spacing;

export const radii = {
  /** rayon-s */
  subtle: 8,
  /** rayon-m */
  mild: 14,
  /** rayon-l */
  regular: 20,
  /** rayon-xl */
  generous: 28,
  /** rayon-plein */
  full: 999,
} as const;

export type RadiusToken = keyof typeof radii;

/** Outline widths. */
export const contour = {
  /** contour-fin: buttons, labels, interface elements */
  thin: 3,
  /** contour-epais: collection cards, banners */
  thick: 4,
} as const;

/** Tilts, for stickers and illustrations only: the interface stays straight. */
export const tilt = {
  soft: '-2deg',
  object: '-4deg',
  strong: '-8deg',
} as const;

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

export const motion = {
  duration: {
    instant: 100,
    quick: 140,
    standard: 180,
    expressive: 220,
    linger: 260,
  },
  easing: {
    enter: 'cubic-bezier(0.16, 1, 0.3, 1)',
    exit: 'cubic-bezier(0.7, 0, 0.3, 1)',
    standard: 'cubic-bezier(0.2, 0, 0, 1)',
  },
} as const;

export type MotionDuration = keyof typeof motion.duration;
export type MotionEasing = keyof typeof motion.easing;

export const layout = {
  containerMargin: spacing.sm,
  containerMarginTablet: spacing.md,
  containerMarginDesktop: spacing.lg,
  contentMaxWidth: 688,
  touchTarget: 44,
  touchGap: 8,
  buttonHeight: 56,
  buttonHeightSmall: 48,
  inputHeight: 56,
  headerHeight: 88,
  tabBarHeight: 68,
  buttonMedium: 40,
  iconButtonSmall: 32,
  iconButtonMedium: 40,
  headerAction: 60,
  toggleThumb: 20,
  toggleTrack: 24,
  toastOffset: 50,
} as const;

export type LayoutToken = keyof typeof layout;

export const breakpoints = {
  mobileSmall: 360,
  mobile: 375,
  mobileComfort: 393,
  mobileLarge: 412,
  mobileMax: 428,
  mobileLandscape: 812,
  tablet: 768,
  desktop: 1024,
} as const;

export type BreakpointToken = keyof typeof breakpoints;

/**
 * The design system only defines a light theme. The dark theme is derived from
 * the same palette, for people who turn it on in the settings.
 */
export const darkModeAdjustments = {
  brandPrimary: palette.sauge500,
  borderContour: palette.sauge200,
  borderSubtle: 'rgba(255, 255, 255, 0.16)',
  overlay: colors.overlay.dark,
} as const;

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
