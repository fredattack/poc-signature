// A wallpaper at a given size: the same component is previewed and exported

import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { Signature } from '@signature/shared/types';
import { fonts } from '@signature/ui/theme';
import { Backdrop } from '@/components/design/Backdrop';
import { Polaroid } from '@/components/design/Pieces';
import type { WallpaperStyle } from '@/constants/wallpapers';
import { pictureSize } from '@/lib/strokes';
import { formatDate } from '@/i18n';

/** The drawing is made for this size, then enlarged to the real screen. */
const DESIGN_WIDTH = 196;
const DESIGN_HEIGHT = 400;

interface WallpaperProps {
  signature: Signature;
  look: WallpaperStyle;
  width: number;
  height: number;
  showName: boolean;
  showDate: boolean;
}

export const Wallpaper = ({
  signature,
  look: { background, color },
  width,
  height,
  showName,
  showDate,
}: WallpaperProps) => {
  const unit = Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);
  const size = pictureSize(signature, 124 * unit);
  return (
    <View style={[styles.wallpaper, { height, width }]}>
      <Backdrop name={background} center={0.52} width={width} height={height} />
      {/* The clock takes the top of the lock screen */}
      <View style={[styles.content, { gap: 14 * unit, top: height * 0.3 }]}>
        <Polaroid
          imageWidth={size.width}
          imageHeight={size.height}
          frame={8 * unit}
          tilt={-4}
        >
          <Image
            source={{ uri: signature.signatureImagePath }}
            style={StyleSheet.absoluteFill}
            resizeMode={signature.photoPath ? 'cover' : 'contain'}
          />
        </Polaroid>
        <View style={styles.texts}>
          {showName && signature.celebrityName !== '' && (
            <Text
              style={[
                styles.name,
                {
                  color,
                  fontSize: 20 * unit,
                  letterSpacing: -0.6 * unit,
                  lineHeight: 24 * unit,
                },
              ]}
              numberOfLines={2}
              allowFontScaling={false}
            >
              {signature.celebrityName}
            </Text>
          )}
          {showDate && (
            <Text
              style={[
                styles.date,
                { color, fontSize: 13 * unit, lineHeight: 18 * unit },
              ]}
              allowFontScaling={false}
            >
              {formatDate(signature.capturedAt)}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
  },
  date: {
    fontFamily: fonts.semibold,
  },
  name: {
    fontFamily: fonts.displayBlack,
    textAlign: 'center',
  },
  texts: {
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  wallpaper: {
    overflow: 'hidden',
  },
});
