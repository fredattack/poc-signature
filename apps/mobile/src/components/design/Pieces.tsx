import React from 'react';
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { Pressable, Text, View } from './native';
import { fonts, palette } from '@signature/ui/theme';
import { useStage } from './Screen';

/** Line of buttons at the top of a screen. */
export const TopBar = ({ children }: { children: React.ReactNode }) => {
  const { top, left, right } = useStage();
  return (
    <View
      style={[
        styles.bar,
        { marginLeft: left + 12, marginRight: right + 12, marginTop: top },
      ]}
    >
      {children}
    </View>
  );
};

interface StickerProps {
  children: string;
  tilt?: number;
  size?: number;
  background?: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export const Sticker = ({
  children,
  tilt = -4,
  size = 24,
  background = palette.blanc,
  color = palette.ink,
  style,
}: StickerProps) => (
  <View
    style={[
      styles.sticker,
      {
        backgroundColor: background,
        transform: [{ rotate: `${tilt}deg` }],
      },
      style,
    ]}
  >
    <Text
      style={[
        styles.stickerText,
        { color, fontSize: size, letterSpacing: size * -0.03 },
      ]}
    >
      {children}
    </Text>
  </View>
);

export const TrialBadge = ({
  title,
  background = palette.blanc,
}: {
  title: string;
  background?: string;
}) => (
  <View style={[styles.badge, { backgroundColor: background }]}>
    <Text style={styles.badgeText}>{title}</Text>
  </View>
);

/** Height left for the picture of a tilted polaroid. */
export const polaroidRoom = (room: number, frame = 12): number =>
  room - frame * 3.8 - 18;

interface PolaroidProps {
  imageWidth: number;
  /** 4/3 of the width, unless told otherwise. */
  imageHeight?: number;
  tilt?: number;
  frame?: number;
  tape?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** A picture in its white frame, slightly tilted. */
export const Polaroid = ({
  imageWidth,
  imageHeight = (imageWidth * 4) / 3,
  tilt = -4,
  frame = 12,
  tape,
  children,
  style,
}: PolaroidProps) => (
  <View
    style={[
      styles.polaroid,
      {
        borderRadius: frame * 0.7,
        padding: frame,
        paddingBottom: frame * 2.8,
        transform: [{ rotate: `${tilt}deg` }],
        width: imageWidth + frame * 2,
      },
      style,
    ]}
  >
    <View style={[styles.picture, { height: imageHeight, width: imageWidth }]}>
      {children}
    </View>
    {tape && <View style={[styles.tape, { backgroundColor: tape }]} />}
  </View>
);

interface SegmentsProps<Value extends string> {
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
  background?: string;
}

export const Segments = <Value extends string>({
  options,
  value,
  onChange,
  background = palette.blanc,
}: SegmentsProps<Value>) => (
  <View
    style={[styles.segments, { backgroundColor: background }]}
    accessibilityRole="radiogroup"
  >
    {options.map((option) => {
      const isSelected = option.value === value;
      return (
        <Pressable
          key={option.value}
          onPress={() => onChange(option.value)}
          style={[styles.segment, isSelected && styles.segmentSelected]}
          accessibilityRole="radio"
          accessibilityState={{ checked: isSelected }}
        >
          <Text
            style={[styles.segmentText, isSelected && { color: palette.blanc }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {option.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

/** White card in a thick ink outline. */
export const OutlinedCard = ({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) => <View style={[styles.card, style]}>{children}</View>;

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  badgeText: {
    color: palette.sauge800,
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
  bar: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 48,
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderRadius: 28,
    borderWidth: 4,
    padding: 18,
  },
  picture: {
    alignItems: 'center',
    backgroundColor: palette.blanc,
    borderRadius: 5,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  polaroid: {
    backgroundColor: palette.blanc,
    boxShadow: '0 14px 26px rgba(30, 34, 15, 0.36)',
  },
  segment: {
    alignItems: 'center',
    borderRadius: 999,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 6,
  },
  segmentSelected: {
    backgroundColor: palette.sauge800,
  },
  segmentText: {
    color: palette.sauge800,
    fontFamily: fonts.bold,
    fontSize: 15,
  },
  segments: {
    borderRadius: 999,
    flexDirection: 'row',
    gap: 4,
    padding: 4,
  },
  sticker: {
    borderColor: palette.ink,
    borderRadius: 14,
    borderWidth: 3,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  stickerText: {
    fontFamily: fonts.displayBlack,
    textAlign: 'center',
  },
  tape: {
    alignSelf: 'center',
    height: 22,
    position: 'absolute',
    top: -11,
    transform: [{ rotate: '-4deg' }],
    width: 56,
  },
});
