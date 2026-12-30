import { typography as tokenTypography } from '../theme/tokens';

type TokenKey = keyof typeof tokenTypography;

const textStyle = (key: TokenKey) => {
  const { fontFamily, fontSize, letterSpacing, lineHeight } =
    tokenTypography[key];
  return { fontFamily, fontSize, letterSpacing, lineHeight };
};

export const typography = {
  h1: textStyle('displayM'),
  h2: textStyle('headingL'),
  h3: textStyle('headingM'),
  h4: textStyle('headingS'),
  body: textStyle('body'),
  bodyLarge: textStyle('bodyL'),
  bodySmall: textStyle('legal'),
  caption: textStyle('caption'),
  legal: textStyle('legal'),
  button: textStyle('button'),
  buttonLarge: textStyle('button'),
  label: textStyle('caption'),
} as const;

export type TypographyKey = keyof typeof typography;
