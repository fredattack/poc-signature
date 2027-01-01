import React from 'react';
import {
  ActivityIndicator,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { Pressable, Text } from './native';
import { fonts, palette } from '@signature/ui/theme';
import { Icon, type IconName } from '@/components/ui/Icon';

type Variant = 'pink' | 'white' | 'green' | 'danger' | 'small';

interface PillButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  /** Alone under a picture: a long title takes a second line. */
  isBig?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Main buttons: pink for the action of the screen, one per screen. */
export const PillButton = ({
  title,
  onPress,
  variant = 'pink',
  icon,
  disabled = false,
  loading = false,
  isBig = false,
  style,
}: PillButtonProps) => {
  const isOff = disabled || loading;
  const isGrey = disabled && !loading && variant === 'pink';
  const color = isGrey ? palette.mousse : TEXT_COLORS[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={isOff}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ busy: loading, disabled: isOff }}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        isBig && styles.big,
        isGrey && styles.grey,
        pressed && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icon && (
            <Icon
              name={icon}
              size={variant === 'small' ? 22 : 24}
              color={color}
              weight="bold"
            />
          )}
          <Text
            style={[
              styles.title,
              variant === 'small' && styles.smallTitle,
              isBig && styles.bigTitle,
              { color },
            ]}
            numberOfLines={isBig ? 2 : 1}
            adjustsFontSizeToFit={!isBig}
          >
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
};

const TEXT_COLORS: Record<Variant, string> = {
  pink: palette.blanc,
  white: palette.ink,
  green: palette.blanc,
  danger: palette.brique,
  small: palette.ink,
};

interface TextLinkProps {
  title: string;
  onPress: () => void;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export const TextLink = ({
  title,
  onPress,
  color = palette.ink,
  style,
}: TextLinkProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    style={[styles.link, style]}
  >
    <Text style={[styles.linkText, { color }]}>{title}</Text>
  </Pressable>
);

interface RoundButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  background?: string;
  iconSize?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** An icon alone, always 48 points wide to be easy to touch. */
export const RoundButton = ({
  icon,
  label,
  onPress,
  color = palette.ink,
  background,
  iconSize = 24,
  disabled = false,
  style,
}: RoundButtonProps) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ disabled }}
    style={[
      styles.round,
      { backgroundColor: background },
      disabled && styles.off,
      style,
    ]}
  >
    <Icon name={icon} size={iconSize} color={color} weight="bold" />
  </Pressable>
);

const styles = StyleSheet.create({
  big: {
    minHeight: 66,
  },
  bigTitle: {
    fontSize: 23,
    lineHeight: 27,
    textAlign: 'center',
  },
  button: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 3,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    minHeight: 56,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  danger: {
    backgroundColor: palette.blanc,
    borderColor: palette.brique,
    borderRadius: 14,
  },
  green: {
    backgroundColor: palette.sauge600,
    borderColor: palette.sauge600,
    borderRadius: 14,
  },
  grey: {
    backgroundColor: palette.sauge100,
    borderColor: palette.sauge100,
    boxShadow: 'none',
  },
  link: {
    alignSelf: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
  },
  linkText: {
    fontFamily: fonts.bold,
    fontSize: 16,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  off: {
    opacity: 0.4,
  },
  pink: {
    backgroundColor: palette.rose,
    borderColor: palette.blanc,
    boxShadow: '0 8px 14px rgba(56, 62, 32, 0.28)',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  round: {
    alignItems: 'center',
    borderRadius: 999,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  small: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  smallTitle: {
    fontSize: 16,
  },
  title: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 19,
  },
  white: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
  },
});
