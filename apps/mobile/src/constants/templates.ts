// Wallpaper template configurations

import { TemplateConfig, TemplateLayout } from '@signature/shared/types';
import { TEMPLATE_STYLES } from './template-colors';

export const templates: TemplateConfig[] = [
  // Free templates
  {
    id: 'minimal-white',
    name: 'Minimal White',
    layout: TemplateLayout.Minimal,
    isPremium: false,
    style: TEMPLATE_STYLES.minimalWhite,
  },
  {
    id: 'elegant-black',
    name: 'Elegant Black',
    layout: TemplateLayout.Elegant,
    isPremium: false,
    style: TEMPLATE_STYLES.elegantBlack,
  },
  {
    id: 'modern-gradient',
    name: 'Modern Gradient',
    layout: TemplateLayout.Modern,
    isPremium: false,
    style: TEMPLATE_STYLES.modernGradient,
  },
  {
    id: 'colorful-pop',
    name: 'Colorful Pop',
    layout: TemplateLayout.Colorful,
    isPremium: false,
    style: TEMPLATE_STYLES.colorfulPop,
  },
  {
    id: 'dark-mode',
    name: 'Dark Mode',
    layout: TemplateLayout.Dark,
    isPremium: false,
    style: TEMPLATE_STYLES.darkMode,
  },

  // Premium templates (15 total - adding 10 more)
  {
    id: 'luxury-gold',
    name: 'Luxury Gold',
    layout: TemplateLayout.Elegant,
    isPremium: true,
    style: TEMPLATE_STYLES.luxuryGold,
  },
  {
    id: 'neon-purple',
    name: 'Neon Purple',
    layout: TemplateLayout.Colorful,
    isPremium: true,
    style: TEMPLATE_STYLES.neonPurple,
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    layout: TemplateLayout.Modern,
    isPremium: true,
    style: TEMPLATE_STYLES.oceanBlue,
  },
  {
    id: 'sunset-orange',
    name: 'Sunset Orange',
    layout: TemplateLayout.Colorful,
    isPremium: true,
    style: TEMPLATE_STYLES.sunsetOrange,
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    layout: TemplateLayout.Elegant,
    isPremium: true,
    style: TEMPLATE_STYLES.forestGreen,
  },
  {
    id: 'rose-gold',
    name: 'Rose Gold',
    layout: TemplateLayout.Elegant,
    isPremium: true,
    style: TEMPLATE_STYLES.roseGold,
  },
  {
    id: 'midnight-blue',
    name: 'Midnight Blue',
    layout: TemplateLayout.Dark,
    isPremium: true,
    style: TEMPLATE_STYLES.midnightBlue,
  },
  {
    id: 'aurora-borealis',
    name: 'Aurora Borealis',
    layout: TemplateLayout.Modern,
    isPremium: true,
    style: TEMPLATE_STYLES.auroraBorealis,
  },
  {
    id: 'vintage-sepia',
    name: 'Vintage Sepia',
    layout: TemplateLayout.Elegant,
    isPremium: true,
    style: TEMPLATE_STYLES.vintageSepia,
  },
  {
    id: 'cosmic-nebula',
    name: 'Cosmic Nebula',
    layout: TemplateLayout.Modern,
    isPremium: true,
    style: TEMPLATE_STYLES.cosmicNebula,
  },
];

export const getFreeTemplates = () => templates.filter((t) => !t.isPremium);
export const getPremiumTemplates = () => templates.filter((t) => t.isPremium);
export const getTemplateById = (id: string) =>
  templates.find((t) => t.id === id);
