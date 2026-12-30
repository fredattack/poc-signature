/**
 * Web-compatible design tokens
 * Re-exports tokens that don't depend on React Native Platform API
 */

export const radii = {
  subtle: 4,
  mild: 8,
  regular: 12,
  generous: 16,
  full: 24,
} as const;

export type RadiusToken = keyof typeof radii;

export const spacing = {
  micro: 4,
  xs: 8,
  sm: 16,
  md: 24,
  lg: 32,
  xl: 48,
  xxl: 64,
} as const;

export type SpacingToken = keyof typeof spacing;

export const typography = {
  displayL: { fontSize: 32, lineHeight: '40px', fontWeight: 700 },
  displayM: { fontSize: 28, lineHeight: '36px', fontWeight: 600 },
  headingL: { fontSize: 24, lineHeight: '32px', fontWeight: 600 },
  headingM: { fontSize: 20, lineHeight: '28px', fontWeight: 600 },
  headingS: { fontSize: 18, lineHeight: '26px', fontWeight: 600 },
  body: { fontSize: 15, lineHeight: '24px', fontWeight: 400 },
  caption: { fontSize: 13, lineHeight: '20px', fontWeight: 500 },
  legal: { fontSize: 12, lineHeight: '18px', fontWeight: 400 },
} as const;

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
  containerMargin: 16,
  containerMarginTablet: 24,
  containerMarginDesktop: 32,
  contentMaxWidth: 688,
  touchTarget: 44,
  touchGap: 8,
  buttonHeight: 56,
  buttonHeightSmall: 48,
  inputHeight: 56,
  headerHeight: 88,
  tabBarHeight: 60,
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

// Re-export colors from tokens (these don't depend on Platform)
export const colors = {
  brand: {
    primary: '#8A9A5B',
    primaryTint: '#93A268',
    primaryShade: '#7F8E54',
    secondary: '#D4C5B1',
    secondaryTint: '#D7CAB7',
    secondaryShade: '#C3B5A3',
    accent: '#A8C3BC',
    accentTint: '#AFC8C1',
    accentShade: '#9BB3AD',
  },
  surface: {
    background: '#F2F4ED',
    backgroundTint: '#F4F6F0',
    backgroundShade: '#E8EAE3',
    backgroundDark: '#232323',
    backgroundDarkTint: '#353535',
    backgroundDarkShade: '#202020',
    card: '#FFFFFF',
    cardDark: '#2C2C2C',
  },
  text: {
    primary: '#232323',
    secondary: 'rgba(35, 35, 35, 0.64)',
    tertiary: 'rgba(35, 35, 35, 0.40)',
    inverse: '#F4F4F4',
    inverseSecondary: 'rgba(244, 244, 244, 0.72)',
    inverseTertiary: 'rgba(244, 244, 244, 0.40)',
  },
  feedback: {
    success: '#6F7F43',
    successTint: '#7B8952',
    successShade: '#66753E',
    warning: '#D9A441',
    warningTint: '#DCAB50',
    warningShade: '#C8973C',
    critical: '#B86445',
    criticalTint: '#BE7054',
    criticalShade: '#A95C3F',
    info: '#A8C3BC',
  },
  overlay: {
    light: 'rgba(212, 197, 177, 0.24)',
    medium: 'rgba(0, 0, 0, 0.16)',
    dark: 'rgba(0, 0, 0, 0.32)',
  },
} as const;

export const darkModeAdjustments = {
  brandPrimary: '#819055',
  brandSecondary: '#C3B5A3',
  accent: '#9BB3AD',
  overlay: colors.overlay.dark,
  shadow: 'rgba(0, 0, 0, 0.32)',
} as const;

export const tokens = {
  colors,
  spacing,
  radii,
  motion,
  layout,
  breakpoints,
  darkModeAdjustments,
};

export type Tokens = typeof tokens;
