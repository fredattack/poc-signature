/**
 * OAuthButton Component
 *
 * OAuth provider button with official branding and icons.
 */

import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { OAuthProvider } from '@signature/shared/types';
import { Icon, IconName } from '@/components/ui/Icon';
import { OAUTH_BRAND_COLORS } from '@/constants/oauth-brands';
import { typography } from '@/constants/typography';
import { fonts, tokens } from '@/theme/tokens';

export interface OAuthButtonProps {
  provider: OAuthProvider;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

const PROVIDER_CONFIG: Record<
  OAuthProvider,
  { name: string; icon: IconName; color: string }
> = {
  google: {
    name: 'Google',
    icon: 'google-logo',
    color: OAUTH_BRAND_COLORS.google,
  },
  apple: {
    name: 'Apple',
    icon: 'apple-logo',
    color: OAUTH_BRAND_COLORS.apple,
  },
  facebook: {
    name: 'Facebook',
    icon: 'facebook-logo',
    color: OAUTH_BRAND_COLORS.facebook,
  },
  twitter: {
    name: 'Twitter',
    icon: 'twitter-logo',
    color: OAUTH_BRAND_COLORS.twitter,
  },
  instagram: {
    name: 'Instagram',
    icon: 'instagram-logo',
    color: OAUTH_BRAND_COLORS.instagram,
  },
  tiktok: {
    name: 'TikTok',
    icon: 'tiktok-logo',
    color: OAUTH_BRAND_COLORS.tiktok,
  },
};

const OAUTH_ICON_SIZE = 20;

/**
 * OAuthButton - OAuth provider authentication button
 *
 * Features:
 * - Provider-specific icons and branding
 * - Scale animation on press
 * - Haptic feedback
 * - Loading state
 * - Full accessibility support
 *
 * @example
 * <OAuthButton
 *   provider="google"
 *   onPress={handleGoogleLogin}
 *   loading={isLoading}
 * />
 */
export const OAuthButton: React.FC<OAuthButtonProps> = ({
  provider,
  onPress,
  loading = false,
  disabled = false,
}) => {
  const scale = useSharedValue(1);
  const config = PROVIDER_CONFIG[provider];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, {
      damping: 15,
      stiffness: 250,
    });
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {
      damping: 15,
      stiffness: 250,
    });
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`Continue with ${config.name}`}
      accessibilityState={{
        disabled: disabled || loading,
        busy: loading,
      }}
    >
      <Animated.View
        style={[
          styles.button,
          animatedStyle,
          (disabled || loading) && styles.disabled,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={tokens.colors.brand.primary} />
        ) : (
          <>
            <View style={styles.iconContainer}>
              <Icon
                name={config.icon}
                size={OAUTH_ICON_SIZE}
                color={config.color}
              />
            </View>
            <Text style={styles.text}>Continue with {config.name}</Text>
          </>
        )}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: tokens.colors.surface.backgroundTint,
    borderColor: tokens.colors.border.contour,
    borderRadius: tokens.radii.mild,
    borderWidth: tokens.contour.thin,
    flexDirection: 'row',
    height: tokens.layout.buttonHeightSmall,
    justifyContent: 'center',
    paddingHorizontal: tokens.spacing.md,
  },
  disabled: {
    opacity: 0.6,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: tokens.spacing.sm,
    width: OAUTH_ICON_SIZE,
  },
  text: {
    color: tokens.colors.text.primary,
    fontFamily: fonts.semibold,
    fontSize: typography.button.fontSize,
    letterSpacing: typography.button.letterSpacing,
    lineHeight: typography.button.lineHeight,
  },
});
