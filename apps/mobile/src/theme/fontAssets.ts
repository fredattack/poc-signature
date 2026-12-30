import MrDafoe from '@expo-google-fonts/mr-dafoe/400Regular/MrDafoe_400Regular.ttf';
import InterBold from '../../assets/fonts/Inter-Bold.otf';
import InterRegular from '../../assets/fonts/Inter-Regular.otf';
import InterSemiBold from '../../assets/fonts/Inter-SemiBold.otf';
import InterDisplayBlack from '../../assets/fonts/InterDisplay-Black.otf';
import InterDisplayExtraBold from '../../assets/fonts/InterDisplay-ExtraBold.otf';
import type { FontFamily } from './tokens';

/** Font files to load at startup, by the family name used in the styles. */
export const fontAssets: Record<FontFamily, number> = {
  'Inter-Regular': InterRegular,
  'Inter-SemiBold': InterSemiBold,
  'Inter-Bold': InterBold,
  'InterDisplay-ExtraBold': InterDisplayExtraBold,
  'InterDisplay-Black': InterDisplayBlack,
  MrDafoe,
};
