import { palette } from '@signature/ui/theme';
import type { TranslationKey } from '@/i18n';

/** Styles of wallpaper: `background` is a name or a colour for `Backdrop`. */
export const WALLPAPERS = [
  { id: 'white', background: palette.blanc, color: palette.ink },
  { id: 'black', background: palette.ink, color: palette.blanc },
  { id: 'gradient', background: 'gradient', color: palette.blanc },
  { id: 'pop', background: 'yellow', color: palette.ink },
  { id: 'night', background: 'night', color: palette.blanc },
] as const satisfies { id: string; background: string; color: string }[];

export type WallpaperStyle = (typeof WALLPAPERS)[number];

export const wallpaperName = ({ id }: WallpaperStyle): TranslationKey =>
  `wallpaper.${id}`;
