import { palette, colors as tokenColors } from '../theme/tokens';

// Backwards-compatible palette mapping to 2025 design tokens
export const colors = {
  // Brand colors
  primary: tokenColors.brand.primary,
  primaryLight: tokenColors.brand.primaryTint,
  primaryDark: tokenColors.brand.primaryShade,
  secondary: tokenColors.brand.secondary,
  secondaryLight: tokenColors.brand.secondary,
  secondaryDark: tokenColors.brand.secondary,
  accent: tokenColors.brand.accent,
  accentLight: tokenColors.brand.accent,
  accentDark: tokenColors.brand.accent,

  // Background colors
  background: tokenColors.surface.background,
  backgroundSecondary: tokenColors.surface.background,
  backgroundTertiary: tokenColors.surface.backgroundShade,
  backgroundDark: tokenColors.surface.backgroundDark,
  backgroundDarkCard: tokenColors.surface.cardDark,
  card: tokenColors.surface.card, // White #FFFFFF for cards only

  // Text colors
  text: tokenColors.text.primary,
  textSecondary: tokenColors.text.secondary,
  textTertiary: tokenColors.text.tertiary,
  textInverse: tokenColors.text.inverse,
  textInverseSecondary: tokenColors.text.inverseSecondary,
  textInverseTertiary: tokenColors.text.inverseTertiary,

  textOnLight: tokenColors.text.onLight,

  // Borders & overlays
  contour: tokenColors.border.contour,
  border: tokenColors.border.subtle,
  borderLight: tokenColors.border.subtle,
  borderMuted: tokenColors.border.subtle,
  borderDark: 'rgba(255, 255, 255, 0.16)',
  overlay: tokenColors.overlay.medium,
  overlayLight: tokenColors.overlay.light,

  // Status colors
  success: tokenColors.feedback.success,
  successLight: tokenColors.feedback.success,
  successDark: tokenColors.feedback.success,
  warning: tokenColors.feedback.warning,
  warningLight: tokenColors.feedback.warning,
  warningDark: tokenColors.feedback.warning,
  error: tokenColors.feedback.critical,
  errorLight: tokenColors.feedback.critical,
  errorDark: tokenColors.feedback.critical,
  info: tokenColors.feedback.info,
} as const;

export type ColorKey = keyof typeof colors;

// Wallpaper background presets. These are user content, not interface colors:
// keep the values stable so that saved wallpapers do not change.
// Free colors available to all users
export const freeColorPresets = [
  {
    id: 'sage',
    name: 'Sauge',
    value: palette.sauge500,
    isPremium: false,
  },
  {
    id: 'beige',
    name: 'Beige',
    value: palette.beige,
    isPremium: false,
  },
  {
    id: 'water',
    name: 'Eau',
    value: palette.eau,
    isPremium: false,
  },
  {
    id: 'pearl',
    name: 'Perle',
    value: '#F2F4ED',
    isPremium: false,
  },
] as const;

// Premium colors available only to premium users
export const premiumColorPresets = [
  {
    id: 'graphite',
    name: 'Graphite',
    value: '#232323',
    isPremium: true,
  },
  {
    id: 'success',
    name: 'Succès',
    value: '#6F7F43',
    isPremium: true,
  },
  {
    id: 'warning',
    name: 'Alerte',
    value: '#D9A441',
    isPremium: true,
  },
  {
    id: 'critical',
    name: 'Critique',
    value: '#B86445',
    isPremium: true,
  },
  {
    id: 'midnight',
    name: 'Minuit',
    value: tokenColors.premium.midnight,
    isPremium: true,
  },
  {
    id: 'rose-gold',
    name: 'Or Rose',
    value: tokenColors.premium.roseGold,
    isPremium: true,
  },
  {
    id: 'emerald',
    name: 'Émeraude',
    value: tokenColors.premium.emerald,
    isPremium: true,
  },
  {
    id: 'lavender',
    name: 'Lavande',
    value: tokenColors.premium.lavender,
    isPremium: true,
  },
] as const;

// Combined list for backwards compatibility
export const templateColorPresets = [
  ...freeColorPresets,
  ...premiumColorPresets,
] as const;
