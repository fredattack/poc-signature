/**
 * MFACodeInput Component
 *
 * 6-digit MFA code input with individual digit boxes and auto-focus.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { typography } from '@/constants/typography';
import { fonts, tokens } from '@/theme/tokens';

export interface MFACodeInputProps {
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  autoFocus?: boolean;
}

/**
 * MFACodeInput - 6-digit MFA code input
 *
 * Features:
 * - Auto-focus on mount
 * - Individual digit display boxes
 * - Smooth animations
 * - Auto-submit on complete
 * - Haptic feedback
 * - Error state
 *
 * @example
 * <MFACodeInput
 *   value={code}
 *   onChangeText={setCode}
 *   error={errors.code}
 *   autoFocus
 * />
 */
export const MFACodeInput: React.FC<MFACodeInputProps> = ({
  value,
  onChangeText,
  error,
  autoFocus = true,
}) => {
  const inputRef = useRef<TextInputInstance>(null);
  const [isFocused, setIsFocused] = useState(false);
  const shakeTranslateX = useSharedValue(0);

  const digits = value.padEnd(6, ' ').split('').slice(0, 6);

  // Auto-focus on mount
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  // Error shake animation
  useEffect(() => {
    if (error) {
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
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [error, shakeTranslateX]);

  // Haptic feedback on digit input
  useEffect(() => {
    if (value.length > 0 && value.length <= 6) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    // Haptic feedback on complete
    if (value.length === 6) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [value.length]);

  const handleChangeText = (text: string) => {
    // Only allow digits
    const cleanedText = text.replace(/[^0-9]/g, '');
    onChangeText(cleanedText);
  };

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeTranslateX.value }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.digitsContainer, animatedContainerStyle]}>
        {digits.map((digit, index) => {
          const isActive = index === value.length;
          const isFilled = digit !== ' ';

          return (
            <View
              key={index}
              style={[
                styles.digitBox,
                isActive && isFocused && styles.digitBoxActive,
                error && styles.digitBoxError,
              ]}
            >
              <Text
                style={[styles.digitText, !isFilled && styles.digitTextEmpty]}
              >
                {isFilled ? digit : ''}
              </Text>
            </View>
          );
        })}
      </Animated.View>

      {/* Hidden Input */}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        keyboardType="number-pad"
        maxLength={6}
        autoFocus={autoFocus}
        style={styles.hiddenInput}
        accessible
        accessibilityLabel="MFA code"
        accessibilityHint="Enter your 6-digit authentication code"
      />

      {/* Error Message */}
      {error && (
        <Text style={styles.errorText} accessible accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: tokens.spacing.md,
  },
  digitBox: {
    alignItems: 'center',
    backgroundColor: tokens.colors.surface.card,
    borderColor: tokens.colors.surface.backgroundShade,
    borderRadius: tokens.radii.regular,
    borderWidth: 2,
    height: tokens.layout.buttonHeight,
    justifyContent: 'center',
    width: tokens.layout.buttonHeight,
    ...tokens.elevation.level1,
  },
  digitBoxActive: {
    borderColor: tokens.colors.brand.primary,
    ...tokens.elevation.level2,
  },
  digitBoxError: {
    borderColor: tokens.colors.feedback.critical,
  },
  digitText: {
    color: tokens.colors.text.primary,
    fontSize: tokens.typography.displayM.fontSize,
    fontFamily: fonts.bold,
    lineHeight: tokens.typography.displayM.lineHeight,
    letterSpacing: tokens.typography.displayM.letterSpacing,
  },
  digitTextEmpty: {
    color: tokens.colors.text.tertiary,
  },
  digitsContainer: {
    flexDirection: 'row',
    gap: tokens.spacing.xs,
  },
  errorText: {
    color: tokens.colors.feedback.critical,
    fontSize: typography.caption.fontSize,
    fontFamily: typography.caption.fontFamily,
    lineHeight: typography.caption.lineHeight,
    letterSpacing: typography.caption.letterSpacing,
    marginTop: tokens.spacing.sm,
    textAlign: 'center',
  },
  hiddenInput: {
    height: 0,
    opacity: 0,
    position: 'absolute',
    width: 0,
  },
});
