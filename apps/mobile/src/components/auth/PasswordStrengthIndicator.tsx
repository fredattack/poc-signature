/**
 * PasswordStrengthIndicator Component
 *
 * Visual indicator of password strength with animated progress bar.
 */

import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { PasswordStrength } from '@signature/shared/types';
import { calculatePasswordStrength } from '@signature/shared/utils';
import { typography } from '@/constants/typography';
import { fonts, tokens } from '@/theme/tokens';

export interface PasswordStrengthIndicatorProps {
  password: string;
  showFeedback?: boolean;
}

const STRENGTH_CONFIG: Record<
  PasswordStrength,
  { color: string; label: string; progress: number }
> = {
  weak: {
    color: tokens.colors.feedback.critical,
    label: 'Faible',
    progress: 0.25,
  },
  medium: {
    color: tokens.colors.feedback.warning,
    label: 'Moyen',
    progress: 0.5,
  },
  strong: {
    color: tokens.colors.brand.primary,
    label: 'Fort',
    progress: 0.75,
  },
  'very-strong': {
    color: tokens.colors.feedback.success,
    label: 'Très Fort',
    progress: 1,
  },
};

/**
 * PasswordStrengthIndicator - Visual password strength meter
 *
 * Features:
 * - Animated progress bar
 * - Color-coded strength levels
 * - Optional feedback messages
 * - Real-time updates
 *
 * @example
 * <PasswordStrengthIndicator
 *   password={password}
 *   showFeedback
 * />
 */
export const PasswordStrengthIndicator: React.FC<
  PasswordStrengthIndicatorProps
> = ({ password, showFeedback = true }) => {
  const result = calculatePasswordStrength(password);
  const config = STRENGTH_CONFIG[result.strength];

  const progress = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
    backgroundColor: config.color,
  }));

  useEffect(() => {
    progress.value = withSpring(config.progress, {
      damping: 20,
      stiffness: 200,
    });
  }, [config.progress, progress]);

  if (!password) return null;

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <Animated.View style={[styles.progressBar, animatedStyle]} />
      </View>

      {/* Strength Label */}
      <Text style={[styles.strengthLabel, { color: config.color }]}>
        {config.label}
      </Text>

      {/* Feedback */}
      {showFeedback && result.feedback.length > 0 && (
        <View style={styles.feedbackContainer}>
          {result.feedback.map((item, index) => (
            <Text key={index} style={styles.feedbackText}>
              • {item}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: tokens.spacing.xs,
  },
  feedbackContainer: {
    marginTop: tokens.spacing.xs,
  },
  feedbackText: {
    color: tokens.colors.text.tertiary,
    fontFamily: fonts.regular,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
    letterSpacing: typography.caption.letterSpacing,
    marginTop: tokens.spacing.micro,
  },
  progressBar: {
    borderRadius: tokens.radii.subtle,
    height: '100%',
  },
  progressBarContainer: {
    backgroundColor: tokens.colors.surface.backgroundTint,
    borderRadius: tokens.radii.subtle,
    height: 4,
    overflow: 'hidden',
    width: '100%',
  },
  strengthLabel: {
    fontSize: typography.caption.fontSize,
    fontFamily: fonts.semibold,
    lineHeight: typography.caption.lineHeight,
    letterSpacing: typography.caption.letterSpacing,
    marginTop: tokens.spacing.micro,
  },
});
