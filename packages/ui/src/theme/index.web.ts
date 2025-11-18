/**
 * Web-compatible theme exports
 * Uses web-specific typography and shadows
 */

export * from './colors';
export * from './spacing';
export * from './typography.web';

// Re-export from tokens
export { radii, radii as radius } from './tokens';

// Web-compatible shadows (CSS box-shadow strings)
export const shadows = {
  subtle: '0 2px 4px rgba(138, 154, 91, 0.05)',
  sm: '0 2px 8px rgba(138, 154, 91, 0.08)',
  md: '0 4px 12px rgba(138, 154, 91, 0.12)',
  lg: '0 8px 24px rgba(138, 154, 91, 0.16)',
  xl: '0 12px 32px rgba(138, 154, 91, 0.2)',
} as const;

// Re-export commonly used values
export { tokens } from './tokens';
