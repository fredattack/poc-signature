import MrDafoe from '@expo-google-fonts/mr-dafoe/400Regular/MrDafoe_400Regular.ttf';
import InterBold from '../../assets/fonts/Inter-Bold.otf';
import InterRegular from '../../assets/fonts/Inter-Regular.otf';
import InterSemiBold from '../../assets/fonts/Inter-SemiBold.otf';
import InterBrand from '../../assets/fonts/InterBrand-Black.otf';
import InterDisplayBlack from '../../assets/fonts/InterDisplay-Black.otf';
import InterDisplayExtraBold from '../../assets/fonts/InterDisplay-ExtraBold.otf';
import type { FontFamily } from './tokens';

/**
 * InterDisplay-Black, basic Latin only, where the capital I has its bars: the
 * plain one reads as an l in the name of the app. React Native cannot ask a
 * font for this variant (cv08) by itself.
 */
export const brandFont = 'InterBrand-Black';

/** Font files to load at startup, by the family name used in the styles. */
export const fontAssets: Record<FontFamily | typeof brandFont, number> = {
  [brandFont]: InterBrand,
  'Inter-Regular': InterRegular,
  'Inter-SemiBold': InterSemiBold,
  'Inter-Bold': InterBold,
  'InterDisplay-ExtraBold': InterDisplayExtraBold,
  'InterDisplay-Black': InterDisplayBlack,
  MrDafoe,
};
