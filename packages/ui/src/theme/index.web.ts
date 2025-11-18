/**
 * Web-compatible theme exports
 * Uses web-specific typography and shadows
 */

export * from './colors';
export * from './spacing';
export * from './typography.web';

// Re-export tokens (avoiding conflicts with dedicated files)
// Use tokens.web.ts to avoid React Native dependencies
export {
  radii,
  radii as radius,
  motion,
  layout,
  breakpoints,
  darkModeAdjustments,
} from './tokens.web';

// Export types from tokens.web
export type {
  RadiusToken,
  MotionDuration,
  MotionEasing,
  LayoutToken,
  BreakpointToken,
} from './tokens.web';

// Web-compatible shadows (CSS box-shadow strings)
export const shadows = {
  subtle: '0 2px 4px rgba(138, 154, 91, 0.05)',
  sm: '0 2px 8px rgba(138, 154, 91, 0.08)',
  md: '0 4px 12px rgba(138, 154, 91, 0.12)',
  lg: '0 8px 24px rgba(138, 154, 91, 0.16)',
  xl: '0 12px 32px rgba(138, 154, 91, 0.2)',
} as const;
