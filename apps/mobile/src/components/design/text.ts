import { StyleSheet } from 'react-native';
import { fonts, palette } from '@signature/ui/theme';

/** The few text styles of the screens. */
export const text = StyleSheet.create({
  body: {
    color: palette.sauge800,
    fontFamily: fonts.regular,
    fontSize: 17,
    lineHeight: 24,
  },
  label: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
  },
  small: {
    color: palette.sauge800,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  title: {
    color: palette.ink,
    fontFamily: fonts.displayBlack,
    fontSize: 38,
    letterSpacing: -1.7,
    lineHeight: 39,
  },
});
