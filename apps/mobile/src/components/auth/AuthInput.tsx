/**
 * AuthInput Component
 *
 * Specialized input component for authentication forms with enhanced
 * validation, animations, and accessibility features.
 */

import React, { ReactNode, useEffect, useState } from 'react';
import {
  KeyboardTypeOptions,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Icon } from '@/components/ui/Icon';
import { typography } from '@/constants/typography';
import { fonts, tokens } from '@/theme/tokens';

export interface AuthInputProps extends Omit<TextInputProps, 'onChange'> {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoComplete?: TextInputProps['autoComplete'];
  error?: string;
  disabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  helperText?: string;
}

/**
 * AuthInput - Enhanced input for authentication
 *
 * Features:
 * - Height: 56pt with 12pt border radius
 * - Smooth animations on focus (200ms)
 * - Error state with shake animation
 * - Password visibility toggle
 * - Full accessibility support (WCAG 3.0 AA/AAA)
 * - Haptic feedback on focus
 *
 * @example
 * <AuthInput
 *   label="Email"
 *   value={email}
 *   onChangeText={setEmail}
 *   keyboardType="email-address"
 *   error={errors.email}
 * />
 */
export const AuthInput: React.FC<AuthInputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoComplete,
  error,
  disabled = false,
  leftIcon,
  rightIcon,
  helperText,
  ...textInputProps
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  // Animation values
  const borderColor = useSharedValue<string>(
    tokens.colors.surface.backgroundShade
  );
  const borderWidth = useSharedValue<number>(1);
  const scale = useSharedValue<number>(1);
  const shakeTranslateX = useSharedValue<number>(0);

  // Animated styles
  const animatedContainerStyle = useAnimatedStyle(() => ({
    borderColor: borderColor.value,
    borderWidth: borderWidth.value,
    transform: [{ scale: scale.value }, { translateX: shakeTranslateX.value }],
  }));

  // Focus animations
  useEffect(() => {
    if (isFocused && !error) {
      borderColor.value = withTiming(tokens.colors.brand.primary, {
        duration: 200,
      });
      borderWidth.value = withSpring(2);
      scale.value = withSpring(1.0, {
        damping: 18,
        stiffness: 200,
      });
    } else if (error) {
      borderColor.value = withTiming(tokens.colors.feedback.critical, {
        duration: 200,
      });
      borderWidth.value = withSpring(2);
    } else {
      borderColor.value = withTiming(tokens.colors.surface.backgroundShade, {
        duration: 200,
      });
      borderWidth.value = withSpring(1);
      scale.value = withSpring(1);
    }
  }, [isFocused, error, borderColor, borderWidth, scale]);

  // Error shake animation
  useEffect(() => {
    if (error) {
      // Shake animation: left -> right -> left -> center
      const shakeSequence = async () => {
        shakeTranslateX.value = withSpring(-10, { damping: 10 });
        await new Promise<void>((resolve) => setTimeout(resolve, 100));
        shakeTranslateX.value = withSpring(10, { damping: 10 });
        await new Promise<void>((resolve) => setTimeout(resolve, 100));
        shakeTranslateX.value = withSpring(-10, { damping: 10 });
        await new Promise<void>((resolve) => setTimeout(resolve, 100));
        shakeTranslateX.value = withSpring(0, { damping: 10 });
      };

      void shakeSequence();

      // Haptic feedback for error
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [error, shakeTranslateX]);

  const handleFocus = () => {
    setIsFocused(true);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View style={styles.container}>
      {/* Label */}
      <Text style={[styles.label, error && styles.labelError]}>{label}</Text>

      {/* Input Container */}
      <Animated.View
        style={[
          styles.inputContainer,
          animatedContainerStyle,
          disabled && styles.inputContainerDisabled,
        ]}
      >
        {/* Left Icon */}
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

        {/* Text Input */}
        <TextInput
          style={[
            styles.input,
            leftIcon ? styles.inputWithLeftIcon : null,
            rightIcon || secureTextEntry ? styles.inputWithRightIcon : null,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={tokens.colors.text.tertiary}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          keyboardType={keyboardType}
          autoComplete={autoComplete}
          autoCapitalize={
            keyboardType === 'email-address' ? 'none' : 'sentences'
          }
          autoCorrect={keyboardType !== 'email-address'}
          onFocus={handleFocus}
          onBlur={handleBlur}
          editable={!disabled}
          accessible
          accessibilityLabel={label}
          accessibilityState={{
            disabled,
          }}
          accessibilityLiveRegion={error ? 'polite' : 'none'}
          {...textInputProps}
        />

        {/* Password Toggle or Right Icon */}
        {secureTextEntry ? (
          <Pressable
            onPress={togglePasswordVisibility}
            style={styles.rightIcon}
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordVisible
                ? 'Masquer le mot de passe'
                : 'Afficher le mot de passe'
            }
          >
            <Icon
              name={isPasswordVisible ? 'eye-slash' : 'eye'}
              size={20}
              color={tokens.colors.text.tertiary}
            />
          </Pressable>
        ) : (
          rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>
        )}
      </Animated.View>

      {/* Error Message */}
      {error && (
        <Text style={styles.errorText} accessible accessibilityRole="alert">
          {error}
        </Text>
      )}

      {/* Helper Text */}
      {helperText && !error && (
        <Text style={styles.helperText}>{helperText}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: tokens.spacing.sm,
  },
  errorText: {
    color: tokens.colors.feedback.critical,
    fontSize: typography.caption.fontSize,
    fontFamily: typography.caption.fontFamily,
    lineHeight: typography.caption.lineHeight,
    letterSpacing: typography.caption.letterSpacing,
    marginTop: tokens.spacing.micro,
  },
  helperText: {
    color: tokens.colors.text.tertiary,
    fontSize: typography.caption.fontSize,
    fontFamily: typography.caption.fontFamily,
    lineHeight: typography.caption.lineHeight,
    letterSpacing: typography.caption.letterSpacing,
    marginTop: tokens.spacing.micro,
  },
  input: {
    color: tokens.colors.text.primary,
    flex: 1,
    fontSize: typography.body.fontSize,
    fontFamily: typography.body.fontFamily,
    lineHeight: typography.body.lineHeight,
    letterSpacing: typography.body.letterSpacing,
    paddingHorizontal: tokens.spacing.sm,
  },
  inputContainer: {
    alignItems: 'center',
    backgroundColor: tokens.colors.surface.card,
    borderRadius: tokens.radii.mild,
    flexDirection: 'row',
    height: tokens.layout.inputHeight,
    ...tokens.elevation.level1,
  },
  inputContainerDisabled: {
    opacity: 0.6,
  },
  inputWithLeftIcon: {
    paddingLeft: tokens.spacing.xs,
  },
  inputWithRightIcon: {
    paddingRight: tokens.spacing.xs,
  },
  label: {
    color: tokens.colors.text.primary,
    fontSize: typography.bodySmall.fontSize,
    fontFamily: fonts.semibold,
    lineHeight: typography.bodySmall.lineHeight,
    letterSpacing: typography.bodySmall.letterSpacing,
    marginBottom: tokens.spacing.xs,
  },
  labelError: {
    color: tokens.colors.feedback.critical,
  },
  leftIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: tokens.spacing.sm,
  },
  rightIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: tokens.spacing.sm,
    minHeight: tokens.layout.touchTarget,
    minWidth: tokens.layout.touchTarget,
  },
});
