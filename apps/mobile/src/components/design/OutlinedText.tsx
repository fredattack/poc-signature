import React from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import { useUnit, View } from './native';
import Svg, { Text } from 'react-native-svg';
import { fonts, palette } from '@signature/ui/theme';

/** Average width of a letter of the display font, for its size. */
const LETTER_RATIO = 0.57;

export interface OutlinedTextProps {
  /** One entry per line, in white unless told otherwise. */
  lines: (string | { text: string; color: string })[];
  width: number;
  size?: number;
  outline?: number;
  lineHeight?: number;
  align?: 'left' | 'center';
  /** In degrees. */
  tilt?: number;
  fontFamily?: string;
  outlineColor?: string;
  isHeader?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** White letters in a thick ink outline, which a React Native text cannot do. */
export const OutlinedText = ({
  lines,
  width,
  size = 46,
  outline = 8,
  lineHeight = 1.02,
  align = 'center',
  tilt = -2,
  fontFamily = fonts.displayBlack,
  outlineColor = palette.ink,
  isHeader = true,
  style,
}: OutlinedTextProps) => {
  const unit = useUnit();
  const content = lines.map((line) =>
    typeof line === 'string' ? { text: line, color: palette.blanc } : line
  );
  const longest = Math.max(...content.map(({ text }) => text.length));
  const fontSize = Math.min(
    size,
    (width - outline * 2) / (longest * LETTER_RATIO)
  );
  const step = fontSize * lineHeight;
  const height = step * content.length + outline * 2;
  const isDisplay = fontFamily === fonts.displayBlack;
  const letterSpacing = isDisplay ? fontSize * -0.045 : 0;
  const wordSpacing = isDisplay ? fontSize * 0.09 : 0;
  // The library centres a line without counting the space added between words
  const middleOf = (text: string) =>
    (width - (text.split(' ').length - 1) * wordSpacing + letterSpacing) / 2;

  return (
    <View
      accessible
      accessibilityRole={isHeader ? 'header' : 'text'}
      accessibilityLabel={content.map(({ text }) => text).join(' ')}
      style={[{ transform: [{ rotate: `${tilt}deg` }], width }, style]}
    >
      <Svg
        width={width * unit}
        height={height * unit}
        viewBox={`0 0 ${width} ${height}`}
      >
        {/* The outlines first: they must not cover the neighbouring line */}
        {[true, false].map((isOutline) =>
          content.map(({ text, color }, index) => (
            <Text
              key={`${isOutline}-${index}`}
              x={align === 'center' ? middleOf(text) : outline}
              y={outline + step * (index + 0.5) + fontSize * 0.36}
              textAnchor={align === 'center' ? 'middle' : 'start'}
              fontFamily={fontFamily}
              fontSize={fontSize}
              letterSpacing={letterSpacing}
              wordSpacing={wordSpacing}
              fill={isOutline ? outlineColor : color}
              stroke={isOutline ? outlineColor : 'none'}
              strokeWidth={isOutline ? outline : 0}
              strokeLinejoin="round"
            >
              {text}
            </Text>
          ))
        )}
      </Svg>
    </View>
  );
};
