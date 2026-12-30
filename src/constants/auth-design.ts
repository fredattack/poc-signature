/**
 * Design constants of the authentication screens.
 *
 * Every visual value comes from src/theme/tokens.ts. Only the animation,
 * dimension and message constants are specific to these screens.
 */

import {
  colors,
  contour,
  elevation,
  fonts,
  palette,
  radii,
  spacing,
} from '../theme/tokens';
import { typography } from './typography';

export const AUTH_COLORS = {
  primary: {
    base: colors.brand.primary,
    dark: colors.brand.primaryShade,
  },
  accent: {
    base: colors.brand.accent,
  },
  pearl: {
    light: palette.sauge100,
  },
  background: {
    light: colors.surface.background,
    surface: colors.surface.card,
  },
  text: {
    primary: colors.text.primary,
    secondary: colors.text.secondary,
    tertiary: colors.text.tertiary,
    inverse: colors.text.inverse,
  },
  system: {
    success: colors.feedback.success,
    warning: colors.feedback.warning,
    error: colors.feedback.critical,
  },
  border: {
    light: colors.border.contour,
  },
} as const;

export const AUTH_TYPOGRAPHY = {
  h1: typography.h1,
  h2: typography.h2,
  h3: typography.h3,
  h4: typography.h4,
  bodyLarge: typography.bodyLarge,
  body: typography.body,
  bodySmall: typography.bodySmall,
  caption: { ...typography.caption, fontFamily: fonts.regular },
  button: typography.button,
} as const;

export const AUTH_SPACING = {
  ...spacing,
  screenMargin: spacing.sm,
  inputPadding: spacing.sm,
  cardPadding: 12,
} as const;

export const AUTH_RADIUS = radii;

export const AUTH_SHADOWS = elevation;

// ============================================================================
// ANIMATION TIMINGS
// ============================================================================

export const AUTH_ANIMATIONS = {
  fast: 150,
  normal: 200,
  slow: 300,
  verySlow: 500,

  // Spring configs
  spring: {
    damping: 18,
    stiffness: 200,
  },

  // Button press
  buttonPress: {
    scaleDown: 0.95,
    scaleUp: 1,
    duration: 100,
  },

  // Input focus
  inputFocus: {
    borderWidth: 2,
    duration: 200,
  },

  // Error shake
  errorShake: {
    distance: 10,
    duration: 300,
    iterations: 3,
  },
} as const;

// ============================================================================
// COMPONENT DIMENSIONS
// ============================================================================

export const AUTH_DIMENSIONS = {
  // Input
  inputHeight: 56,
  inputBorderWidth: contour.thin,
  inputFocusBorderWidth: contour.thin,

  // Button
  buttonHeight: {
    large: 56,
    medium: 48,
    small: 44,
  },

  // OAuth Button
  oauthButtonHeight: 48,
  oauthIconSize: 20,

  // Touch targets (min 44pt for accessibility)
  minTouchTarget: 44,

  // MFA Code Input
  mfaCodeDigitSize: 56,
  mfaCodeDigitSpacing: 12,
} as const;

// ============================================================================
// ERROR MESSAGES (French + English)
// ============================================================================

export const AUTH_ERROR_MESSAGES = {
  fr: {
    network: 'Erreur de connexion. Vérifiez votre internet.',
    unauthorized: 'Email ou mot de passe incorrect',
    email_taken: 'Cet email est déjà utilisé',
    invalid_token: 'Token invalide ou expiré',
    mfa_required: 'Code MFA requis',
    mfa_invalid: 'Code MFA invalide',
    server_error: 'Erreur serveur. Réessayez plus tard.',
    validation_failed: 'Vérifiez les champs du formulaire',
    password_mismatch: 'Les mots de passe ne correspondent pas',
    weak_password: 'Le mot de passe est trop faible',
    invalid_email: 'Email invalide',
  },
  en: {
    network: 'Connection error. Check your internet.',
    unauthorized: 'Invalid email or password',
    email_taken: 'This email is already in use',
    invalid_token: 'Invalid or expired token',
    mfa_required: 'MFA code required',
    mfa_invalid: 'Invalid MFA code',
    server_error: 'Server error. Try again later.',
    validation_failed: 'Check form fields',
    password_mismatch: 'Passwords do not match',
    weak_password: 'Password is too weak',
    invalid_email: 'Invalid email',
  },
} as const;

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type AuthColor = typeof AUTH_COLORS;
export type AuthTypography = typeof AUTH_TYPOGRAPHY;
export type AuthSpacing = typeof AUTH_SPACING;
export type AuthRadius = typeof AUTH_RADIUS;
export type AuthShadow = typeof AUTH_SHADOWS;
export type AuthAnimation = typeof AUTH_ANIMATIONS;
export type AuthDimension = typeof AUTH_DIMENSIONS;
