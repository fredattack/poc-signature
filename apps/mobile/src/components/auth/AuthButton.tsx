/**
 * AuthButton Component
 *
 * Specialized button for authentication screens with gradient backgrounds,
 * animations, and enhanced accessibility.
 */

import React, { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import type { ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
// import { LinearGradient } from 'expo-linear-gradient'; // Install with: npm install expo-linear-gradient
import { typography } from '@/constants/typography';
import { tokens } from '@/theme/tokens';

export type AuthButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface AuthButtonProps {
  title: string;
  onPress: () => void;
  variant?: AuthButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  haptic?: boolean;
  style?: ViewStyle;
}

/**
 * AuthButton - Enhanced button for authentication
 *
 * Variants:
 * - PRIMARY: Gradient background, white text, level3 shadow
 * - SECONDARY: Surface background, border, primary text
 * - GHOST: Transparent, primary text
 *
 * Features:
 * - Scale animation on press (0.95)
 * - Haptic feedback
 * - Loading state with spinner
 * - Full accessibility support
 *
 * @example
 * <AuthButton
 *   title="Sign In"
 *   onPress={handleLogin}
 *   variant="primary"
 *   loading={isLoading}
 * />
 */
export const AuthButton: React.FC<AuthButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  haptic = true,
  style,
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, {
      damping: 15,
      stiffness: 250,
    });

    if (haptic) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {
      damping: 15,
      stiffness: 250,
    });
  };

  const handlePress = () => {
    if (haptic && variant === 'primary') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onPress();
  };

  const buttonHeight =
    variant === 'primary'
      ? tokens.layout.buttonHeight
      : variant === 'secondary'
        ? tokens.layout.buttonHeightSmall
        : tokens.layout.touchTarget;

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          color={
            variant === 'primary'
              ? tokens.colors.text.inverse
              : tokens.colors.brand.primary
          }
        />
      );
    }

    return (
      <>
        {leftIcon && <>{leftIcon}</>}
        <Text
          style={[
            styles.buttonText,
            variant === 'primary' && styles.primaryText,
            variant === 'secondary' && styles.secondaryText,
            variant === 'ghost' && styles.ghostText,
          ]}
        >
          {title}
        </Text>
        {rightIcon && <>{rightIcon}</>}
      </>
    );
  };

  if (variant === 'primary') {
    return (
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        accessible
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{
          disabled: disabled || loading,
          busy: loading,
        }}
      >
        <Animated.View
          style={[
            styles.primaryButton,
            animatedStyle,
            { height: buttonHeight },
            disabled && styles.disabled,
            style,
          ]}
        >
          {/* TODO: Uncomment when expo-linear-gradient is installed
          <LinearGradient
            colors={[
              tokens.colors.brand.primary,
              tokens.colors.brand.accent,
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.primaryButton, { height: buttonHeight }]}
          >
            {renderContent()}
          </LinearGradient>
          */}
          {renderContent()}
        </Animated.View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      accessible
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{
        disabled: disabled || loading,
        busy: loading,
      }}
    >
      <Animated.View
        style={[
          styles.button,
          { height: buttonHeight },
          variant === 'secondary' && styles.secondaryButton,
          variant === 'ghost' && styles.ghostButton,
          animatedStyle,
          disabled && styles.disabled,
          style,
        ]}
      >
        {renderContent()}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: tokens.spacing.md,
  },
  buttonText: {
    fontSize: typography.button.fontSize,
    fontWeight: typography.button.fontWeight,
    lineHeight: typography.button.lineHeight,
    letterSpacing: typography.button.letterSpacing,
  },
  disabled: {
    opacity: 0.6,
  },
  ghostButton: {
    backgroundColor: 'transparent',
    borderRadius: tokens.radii.mild,
  },
  ghostText: {
    color: tokens.colors.brand.primary,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: tokens.colors.brand.primary, // Solid color until gradient is installed
    borderRadius: tokens.radii.generous,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: tokens.spacing.md,
    ...tokens.elevation.level3,
  },
  primaryText: {
    color: tokens.colors.text.inverse,
  },
  secondaryButton: {
    backgroundColor: tokens.colors.surface.backgroundTint,
    borderColor: tokens.colors.surface.backgroundShade,
    borderRadius: tokens.radii.regular,
    borderWidth: 1,
  },
  secondaryText: {
    color: tokens.colors.brand.primary,
  },
});
