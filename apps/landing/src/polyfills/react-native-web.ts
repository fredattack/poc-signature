/**
 * React Native polyfill for web
 * Provides minimal shims to prevent build errors when theme files reference React Native
 */

export const Platform = {
  OS: 'web' as const,
  select: <T>(specifics: { ios?: T; android?: T; default?: T; web?: T }) => {
    return specifics.web || specifics.default;
  },
};

export const useColorScheme = () => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
};

export const TextStyle = {};

export default {
  Platform,
  useColorScheme,
};
