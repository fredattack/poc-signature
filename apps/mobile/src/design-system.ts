/**
 * Design System - Consolidated reference for all design tokens
 *
 * This file provides a consolidated view of the design system.
 * The actual implementation is in /src/theme/tokens.ts,
 * the rules are in /docs/02-UX-UI/README.md
 *
 * Usage:
 * - For components: import { useThemeTokens } from '@signature/ui/theme'
 * - For direct access: import { tokens } from './design-system'
 */

export { tokens, type Tokens } from './theme/tokens';
export { useThemeTokens, useThemeMode, ThemeProvider } from './theme';
