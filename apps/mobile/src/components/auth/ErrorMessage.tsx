/**
 * ErrorMessage Component
 *
 * Toast-style error message with auto-dismiss and swipe gesture.
 */

import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  SlideInUp,
  SlideOutUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { Icon } from '@/components/ui/Icon';
import { typography } from '@/constants/typography';
import { tokens } from '@/theme/tokens';

export interface ErrorMessageProps {
  message: string;
  visible: boolean;
  onDismiss?: () => void;
  autoHideDuration?: number;
}

/**
 * ErrorMessage - Toast-style error notification
 *
 * Features:
 * - Slide in from top
 * - Auto-dismiss after 5s
 * - Swipe to dismiss
 * - Haptic feedback
 * - Tap to dismiss
 *
 * @example
 * <ErrorMessage
 *   message="Invalid email or password"
 *   visible={!!error}
 *   onDismiss={() => setError(null)}
 * />
 */
export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  visible,
  onDismiss,
  autoHideDuration = 5000,
}) => {
  const translateY = useSharedValue(0);

  // Auto-dismiss timer
  useEffect(() => {
    if (visible && autoHideDuration > 0) {
      const timer = setTimeout(() => {
        onDismiss?.();
      }, autoHideDuration);

      return () => clearTimeout(timer);
    }

    return undefined;
  }, [visible, autoHideDuration, onDismiss]);

  // Haptic feedback on show
  useEffect(() => {
    if (visible) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [visible]);

  // Swipe gesture
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY < 0) {
        translateY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      if (event.translationY < -50) {
        // Swipe up threshold
        onDismiss?.();
      } else {
        translateY.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  return (
    <Animated.View
      style={styles.container}
      entering={SlideInUp.duration(300)}
      exiting={SlideOutUp.duration(300)}
    >
      <GestureDetector gesture={panGesture}>
        <Pressable
          onPress={onDismiss}
          accessible
          accessibilityRole="alert"
          accessibilityLabel={message}
        >
          <Animated.View style={[styles.errorBanner, animatedStyle]}>
            <Icon
              name="warning"
              size={20}
              color={tokens.colors.text.inverse}
            />
            <Text style={styles.message} numberOfLines={2}>
              {message}
            </Text>
            <Pressable
              onPress={onDismiss}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Dismiss error"
            >
              <Icon name="x" size={20} color={tokens.colors.text.inverse} />
            </Pressable>
          </Animated.View>
        </Pressable>
      </GestureDetector>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  closeButton: {
    alignItems: 'center',
    height: tokens.layout.iconButtonSmall,
    justifyContent: 'center',
    width: tokens.layout.iconButtonSmall,
  },
  container: {
    left: tokens.spacing.sm,
    position: 'absolute',
    right: tokens.spacing.sm,
    top: tokens.spacing.lg,
    zIndex: 9999,
  },
  errorBanner: {
    alignItems: 'center',
    backgroundColor: tokens.colors.feedback.critical,
    borderRadius: tokens.radii.regular,
    flexDirection: 'row',
    padding: tokens.spacing.md,
    ...tokens.elevation.level2,
  },
  message: {
    color: tokens.colors.text.inverse,
    flex: 1,
    fontSize: typography.bodySmall.fontSize,
    fontWeight: '500',
    lineHeight: typography.bodySmall.lineHeight,
    letterSpacing: typography.bodySmall.letterSpacing,
    marginLeft: tokens.spacing.sm,
    marginRight: tokens.spacing.xs,
  },
});
