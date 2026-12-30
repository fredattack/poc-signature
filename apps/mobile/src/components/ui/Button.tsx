import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { fonts, useThemeTokens } from '@signature/ui/theme';
import { useHaptics } from '@/hooks/useHaptics';

export type ButtonVariant = 'action' | 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

/**
 * Button component with animations and accessibility
 *
 * Features:
 * - Scale animation on press (0.98)
 * - Loading state with spinner
 * - Four variants: action (the main action, one per screen), primary,
 *   secondary, ghost
 * - Full accessibility support
 *
 * @example
 * <Button
 *   title="Save"
 *   onPress={handleSave}
 *   variant="primary"
 *   loading={isSaving}
 * />
 */
export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
  icon,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const theme = useThemeTokens();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const scale = useSharedValue(1);
  const haptics = useHaptics();

  const indicatorColor = {
    action: theme.colors.text.onDark,
    primary: theme.colors.text.inverse,
    secondary: theme.colors.brand.primary,
    ghost: theme.colors.brand.primary,
  }[variant];

  const buttonStyles = [
    styles.button,
    styles[`${variant}Button`],
    styles[`${size}Button`],
    fullWidth && styles.fullWidth,
    (disabled || loading) && styles.disabled,
    style,
  ];

  const textStyles = [
    styles.buttonText,
    styles[`${variant}Text`],
    styles[`${size}Text`],
    textStyle,
  ];

  // Animated style with spring physics for organic feel
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    // Light haptic on press start
    haptics.triggerLight();

    // Smooth scale down with spring physics
    scale.value = withSpring(0.95, {
      damping: 15,
      stiffness: 250,
    });
  };

  const handlePressOut = () => {
    // Smooth scale up with spring physics
    scale.value = withSpring(1, {
      damping: 15,
      stiffness: 250,
    });
  };

  const handlePress = () => {
    // Medium haptic for action and primary, light for others
    if (variant === 'primary' || variant === 'action') {
      haptics.triggerMedium();
    } else {
      haptics.triggerLight();
    }

    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{
        disabled: disabled || loading,
        busy: loading,
      }}
    >
      <Animated.View style={[buttonStyles, animatedStyle]}>
        {loading ? (
          <ActivityIndicator color={indicatorColor} />
        ) : (
          <View style={styles.content}>
            {icon && <View style={styles.icon}>{icon}</View>}
            <Text style={textStyles}>{title}</Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
};

const createStyles = ({
  colors,
  tokens,
}: ReturnType<typeof useThemeTokens>) => {
  // 19px bold is the minimum for white text on the action colour
  const baseTypography = {
    fontFamily: tokens.typography.button.fontFamily,
    fontSize: tokens.typography.button.fontSize,
    lineHeight: tokens.typography.button.lineHeight,
    letterSpacing: tokens.typography.button.letterSpacing,
  };

  const smallTypography = {
    fontFamily: fonts.bold,
    fontSize: tokens.typography.body.fontSize,
    lineHeight: tokens.typography.body.lineHeight,
    letterSpacing: tokens.typography.body.letterSpacing,
  };

  return StyleSheet.create({
    actionButton: {
      backgroundColor: colors.brand.action,
      borderColor: colors.text.onDark,
      borderRadius: tokens.radii.full,
      borderWidth: tokens.contour.thin,
      ...tokens.elevation.level2,
    },
    actionText: {
      color: colors.text.onDark,
    },
    button: {
      alignItems: 'center',
      borderRadius: tokens.radii.mild,
      flexDirection: 'row',
      justifyContent: 'center',
    },
    buttonText: baseTypography,
    content: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
    },
    disabled: {
      opacity: 0.48,
    },
    fullWidth: {
      width: '100%',
    },
    ghostButton: {
      backgroundColor: 'transparent',
    },
    ghostText: {
      color: colors.brand.primary,
    },
    icon: {
      marginRight: tokens.spacing.xs,
    },
    largeButton: {
      height: tokens.layout.buttonHeight,
      paddingHorizontal: tokens.spacing.lg,
    },
    largeText: baseTypography,
    mediumButton: {
      height: tokens.layout.buttonHeight,
      paddingHorizontal: tokens.spacing.md,
    },
    mediumText: baseTypography,
    primaryButton: {
      backgroundColor: colors.brand.primary,
    },
    primaryText: {
      color: colors.text.inverse,
    },
    secondaryButton: {
      backgroundColor: colors.surface.card,
      borderColor: colors.border.contour,
      borderWidth: tokens.contour.thin,
    },
    secondaryText: {
      color: colors.text.primary,
    },
    smallButton: {
      height: tokens.layout.buttonHeightSmall,
      paddingHorizontal: tokens.spacing.sm,
    },
    smallText: smallTypography,
  });
};
