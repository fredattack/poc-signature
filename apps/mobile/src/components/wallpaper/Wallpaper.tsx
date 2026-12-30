// A wallpaper at a given size: the same component is previewed and exported

import React, { useId, useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Signature, TemplateConfig } from '@signature/shared/types';
import { formatLocation } from '@signature/shared/utils';
import { fonts } from '@signature/ui/theme';
import { formatDate } from '@/i18n';

export interface WallpaperProps {
  signature: Signature;
  template: TemplateConfig;
  width: number;
  height: number;
  /** The strokes alone, when there is no photo to show. */
  strokesUri?: string;
  backgroundUri?: string;
  showName: boolean;
  showDate: boolean;
  showPlace: boolean;
}

export const Wallpaper: React.FC<WallpaperProps> = ({
  signature,
  template,
  width,
  height,
  strokesUri,
  backgroundUri,
  showName,
  showDate,
  showPlace,
}) => {
  const { backgroundColor, gradient, textColor } = template.style;
  const styles = useMemo(
    () => createStyles(width, textColor),
    [width, textColor]
  );
  const gradientId = useId();

  return (
    <View style={{ backgroundColor, height, width }}>
      {gradient && (
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient
              id={gradientId}
              x1={gradient.start.x}
              y1={gradient.start.y}
              x2={gradient.end.x}
              y2={gradient.end.y}
            >
              {gradient.colors.map((color, index) => (
                <Stop
                  key={color}
                  offset={index / (gradient.colors.length - 1)}
                  stopColor={color}
                />
              ))}
            </LinearGradient>
          </Defs>
          <Rect width={width} height={height} fill={`url(#${gradientId})`} />
        </Svg>
      )}
      {backgroundUri && (
        <Image
          source={{ uri: backgroundUri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      )}
      {/* The clock takes the top of the lock screen */}
      <View style={styles.content}>
        <Image
          source={{ uri: strokesUri ?? signature.signatureImagePath }}
          style={styles.image}
          tintColor={strokesUri && textColor}
          resizeMode="contain"
        />
        {showName && signature.celebrityName !== '' && (
          <Text style={styles.name} numberOfLines={2}>
            {signature.celebrityName}
          </Text>
        )}
        {showDate && (
          <Text style={styles.detail}>{formatDate(signature.capturedAt)}</Text>
        )}
        {showPlace && signature.location && (
          <Text style={styles.detail}>
            {formatLocation(
              signature.location.city,
              signature.location.country
            )}
          </Text>
        )}
      </View>
    </View>
  );
};

const createStyles = (width: number, color: string) =>
  StyleSheet.create({
    content: {
      alignItems: 'center',
      bottom: '12%',
      justifyContent: 'center',
      left: '7%',
      position: 'absolute',
      right: '7%',
      top: '28%',
    },
    detail: {
      color,
      fontFamily: fonts.semibold,
      fontSize: width * 0.04,
      marginTop: width * 0.01,
    },
    image: {
      flexShrink: 1,
      height: width * 1.15,
      width: '100%',
    },
    name: {
      color,
      fontFamily: fonts.displayBlack,
      fontSize: width * 0.08,
      marginTop: width * 0.04,
      textAlign: 'center',
    },
  });
