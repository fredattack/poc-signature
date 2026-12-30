import type { TemplateStyle } from '@signature/shared/types';
import { tokens } from '@/theme/tokens';

export const TEMPLATE_STYLES = {
  minimalWhite: {
    backgroundColor: tokens.colors.templates.neutralWhite,
    textColor: tokens.colors.templates.neutralBlack,
  },
  elegantBlack: {
    backgroundColor: tokens.colors.templates.neutralBlack,
    textColor: tokens.colors.templates.neutralWhite,
  },
  modernGradient: {
    backgroundColor: tokens.colors.templates.modernPurple,
    textColor: tokens.colors.templates.neutralWhite,
    gradient: {
      colors: [
        tokens.colors.templates.modernPurple,
        tokens.colors.templates.modernPink,
      ],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
  },
  colorfulPop: {
    backgroundColor: tokens.colors.templates.colorfulAmber,
    textColor: tokens.colors.templates.colorfulSlate,
    accentColor: tokens.colors.templates.modernPink,
  },
  darkMode: {
    backgroundColor: tokens.colors.templates.darkModeSlate,
    textColor: tokens.colors.templates.darkModeText,
    accentColor: tokens.colors.templates.darkModeAccent,
  },
  luxuryGold: {
    backgroundColor: tokens.colors.templates.luxuryBackground,
    textColor: tokens.colors.templates.luxuryText,
    accentColor: tokens.colors.templates.luxuryAccent,
  },
  neonPurple: {
    backgroundColor: tokens.colors.templates.neutralBlack,
    textColor: tokens.colors.templates.neonText,
    accentColor: tokens.colors.templates.modernPink,
    gradient: {
      colors: [
        tokens.colors.templates.gradientViolet,
        tokens.colors.templates.modernPink,
        tokens.colors.templates.colorfulAmber,
      ],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
  },
  oceanBlue: {
    backgroundColor: tokens.colors.templates.oceanDeep,
    textColor: tokens.colors.templates.neutralWhite,
    gradient: {
      colors: [
        tokens.colors.templates.oceanDeep,
        tokens.colors.templates.oceanBright,
      ],
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    },
  },
  sunsetOrange: {
    backgroundColor: tokens.colors.templates.sunsetOrange,
    textColor: tokens.colors.templates.neutralWhite,
    gradient: {
      colors: [
        tokens.colors.templates.sunsetOrange,
        tokens.colors.templates.sunsetRed,
        tokens.colors.templates.sunsetPurple,
      ],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
  },
  forestGreen: {
    backgroundColor: tokens.colors.templates.forestDeep,
    textColor: tokens.colors.templates.neutralWhite,
    accentColor: tokens.colors.templates.forestAccent,
  },
  roseGold: {
    backgroundColor: tokens.colors.templates.roseBackground,
    textColor: tokens.colors.templates.roseText,
    accentColor: tokens.colors.templates.roseAccent,
  },
  midnightBlue: {
    backgroundColor: tokens.colors.templates.midnightBackground,
    textColor: tokens.colors.templates.midnightText,
    accentColor: tokens.colors.templates.midnightAccent,
  },
  auroraBorealis: {
    backgroundColor: tokens.colors.templates.neutralBlack,
    textColor: tokens.colors.templates.neutralWhite,
    gradient: {
      colors: [
        tokens.colors.templates.auroraGreen,
        tokens.colors.templates.auroraBlue,
        tokens.colors.templates.auroraPurple,
        tokens.colors.templates.modernPink,
      ],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
  },
  vintageSepia: {
    backgroundColor: tokens.colors.templates.vintageBackground,
    textColor: tokens.colors.templates.vintageText,
    accentColor: tokens.colors.templates.vintageAccent,
  },
  cosmicNebula: {
    backgroundColor: tokens.colors.templates.luxuryBackground,
    textColor: tokens.colors.templates.neutralWhite,
    gradient: {
      colors: [
        tokens.colors.templates.cosmicDeep,
        tokens.colors.templates.gradientViolet,
        tokens.colors.templates.modernPink,
        tokens.colors.templates.colorfulAmber,
      ],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
  },
} satisfies Record<string, TemplateStyle>;
