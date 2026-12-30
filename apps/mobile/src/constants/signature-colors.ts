import { SignatureColor } from '@signature/shared/types';
import { tokens } from '@/theme/tokens';

export type SignatureColorOption = {
  name: string;
  value: SignatureColor;
  hex: string;
};

export const SIGNATURE_COLOR_MAP: Record<SignatureColor, string> = {
  [SignatureColor.Black]: tokens.colors.signature.strokeBlack,
  [SignatureColor.Blue]: tokens.colors.signature.strokeBlue,
  [SignatureColor.Red]: tokens.colors.signature.strokeRed,
  [SignatureColor.White]: tokens.colors.signature.strokeWhite,
  [SignatureColor.SageGreen]: tokens.colors.signature.strokeSage,
};

export const SIGNATURE_DROPDOWN_OPTIONS: SignatureColorOption[] = [
  {
    name: 'Black',
    value: SignatureColor.Black,
    hex: SIGNATURE_COLOR_MAP[SignatureColor.Black],
  },
  {
    name: 'Blue',
    value: SignatureColor.Blue,
    hex: SIGNATURE_COLOR_MAP[SignatureColor.Blue],
  },
  {
    name: 'Red',
    value: SignatureColor.Red,
    hex: SIGNATURE_COLOR_MAP[SignatureColor.Red],
  },
  {
    name: 'Sage Green',
    value: SignatureColor.SageGreen,
    hex: SIGNATURE_COLOR_MAP[SignatureColor.SageGreen],
  },
];

export const SIGNATURE_PICKER_OPTIONS = [
  {
    value: SignatureColor.Black,
    displayColor: SIGNATURE_COLOR_MAP[SignatureColor.Black],
  },
  {
    value: SignatureColor.Blue,
    displayColor: SIGNATURE_COLOR_MAP[SignatureColor.Blue],
  },
  {
    value: SignatureColor.Red,
    displayColor: SIGNATURE_COLOR_MAP[SignatureColor.Red],
  },
  {
    value: SignatureColor.White,
    displayColor: SIGNATURE_COLOR_MAP[SignatureColor.White],
  },
];

export const SIGNATURE_BACKGROUND_OPTIONS = [
  {
    name: 'Pearl (Default)',
    value: tokens.colors.signature.backgroundPearl,
  },
  {
    name: 'White',
    value: tokens.colors.signature.backgroundWhite,
  },
  {
    name: 'Sage',
    value: tokens.colors.signature.backgroundSage,
  },
  {
    name: 'Beige',
    value: tokens.colors.signature.backgroundBeige,
  },
  {
    name: 'Light Blue',
    value: tokens.colors.signature.backgroundLightBlue,
  },
  {
    name: 'Black',
    value: tokens.colors.signature.backgroundBlack,
  },
];
