/**
 * Login Screen
 *
 * Modern login screen with email/password and OAuth providers.
 * Includes validation, MFA support, and anonymous mode.
 */

import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/authStore';
import { useOAuth } from '@/hooks/useOAuth';
import {
  AuthButton,
  AuthInput,
  ErrorMessage,
  LoadingOverlay,
  OAuthButton,
} from '@/components/auth';
import { validateEmail } from '@signature/shared/utils';
import { useAnalytics } from '@/hooks/useAnalytics';
import { ANALYTICS_EVENTS } from '@/constants/analytics-events';
import { typography } from '@/constants/typography';
import { tokens } from '@/theme/tokens';

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading, error, clearError, requiresMFA } = useAuthStore();
  const {
    loginWithGoogle,
    loginWithApple,
    isLoading: oauthLoading,
    error: oauthError,
    clearError: clearOAuthError,
  } = useOAuth();
  const { track } = useAnalytics();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Combined loading state
  const isAnyLoading = isLoading || oauthLoading;

  const handleLogin = async () => {
    // Validate
    const newErrors: Record<string, string> = {};

    const emailError = validateEmail(email);
    if (emailError) newErrors.email = emailError;

    if (!password) newErrors.password = 'Mot de passe requis';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await login(email, password);

      if (requiresMFA) {
        // Redirect to MFA verification
        track(ANALYTICS_EVENTS.LOGIN_COMPLETED, {
          auth_method: 'email_mfa',
        });
        router.push('/(auth)/mfa/verify');
      } else {
        // Login complete
        track(ANALYTICS_EVENTS.LOGIN_COMPLETED, {
          auth_method: 'email',
        });
        router.replace('/(tabs)');
      }
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  const handleOAuthLogin = async (provider: 'google' | 'apple') => {
    let success = false;

    if (provider === 'google') {
      success = await loginWithGoogle();
    } else if (provider === 'apple') {
      success = await loginWithApple();
    }

    if (success) {
      track(ANALYTICS_EVENTS.LOGIN_COMPLETED, {
        auth_method: provider,
      });

      if (requiresMFA) {
        router.push('/(auth)/mfa/verify');
      } else {
        router.replace('/(tabs)');
      }
    }
  };

  const handleContinueAnonymous = () => {
    track(ANALYTICS_EVENTS.LOGIN_COMPLETED, {
      auth_method: 'anonymous',
    });
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Bienvenue</Text>
          <Text style={styles.subtitle}>
            Connectez-vous pour synchroniser vos signatures
          </Text>
        </View>

        {/* Email Input */}
        <AuthInput
          label="Email"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setErrors({ ...errors, email: '' });
          }}
          placeholder="votre@email.com"
          keyboardType="email-address"
          autoComplete="email"
          error={errors.email}
        />

        {/* Password Input */}
        <AuthInput
          label="Mot de passe"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setErrors({ ...errors, password: '' });
          }}
          placeholder="Entrez votre mot de passe"
          secureTextEntry
          autoComplete="password"
          error={errors.password}
        />

        {/* Forgot Password */}
        <AuthButton
          title="Mot de passe oublié ?"
          onPress={() => router.push('/(auth)/forgot-password')}
          variant="ghost"
          haptic={false}
          style={styles.forgotButton}
        />

        {/* Login Button */}
        <AuthButton
          title="Se connecter"
          onPress={() => void handleLogin()}
          variant="primary"
          loading={isLoading}
          disabled={isAnyLoading || !email || !password}
        />

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OU</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* OAuth Buttons */}
        <OAuthButton
          provider="google"
          onPress={() => void handleOAuthLogin('google')}
          loading={oauthLoading}
          disabled={isAnyLoading}
        />

        <OAuthButton
          provider="apple"
          onPress={() => void handleOAuthLogin('apple')}
          loading={oauthLoading}
          disabled={isAnyLoading}
        />

        {/* Continue Anonymous */}
        <AuthButton
          title="Continuer sans compte"
          onPress={handleContinueAnonymous}
          variant="ghost"
          disabled={isAnyLoading}
          style={styles.anonymousButton}
        />

        {/* Sign Up Link */}
        <View style={styles.signUpContainer}>
          <Text style={styles.signUpText}>Pas de compte ? </Text>
          <AuthButton
            title="S'inscrire"
            onPress={() => router.push('/(auth)/signup')}
            variant="ghost"
            haptic={false}
          />
        </View>
      </ScrollView>

      <LoadingOverlay visible={isAnyLoading} message="Connexion..." />
      <ErrorMessage
        message={error ?? oauthError ?? ''}
        visible={!!(error ?? oauthError)}
        onDismiss={() => {
          clearError();
          clearOAuthError();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  anonymousButton: {
    marginTop: tokens.spacing.md,
  },
  container: {
    backgroundColor: tokens.colors.surface.background,
    flex: 1,
  },
  content: {
    padding: tokens.spacing.lg,
  },
  divider: {
    alignItems: 'center',
    flexDirection: 'row',
    marginVertical: tokens.spacing.lg,
  },
  dividerLine: {
    backgroundColor: tokens.colors.surface.backgroundShade,
    flex: 1,
    height: 1,
  },
  dividerText: {
    ...typography.caption,
    color: tokens.colors.text.tertiary,
    marginHorizontal: tokens.spacing.md,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: tokens.spacing.sm,
  },
  header: {
    marginBottom: tokens.spacing.xl,
  },
  scrollView: {
    flex: 1,
  },
  signUpContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: tokens.spacing.xl,
  },
  signUpText: {
    ...typography.body,
    color: tokens.colors.text.secondary,
  },
  subtitle: {
    ...typography.body,
    color: tokens.colors.text.secondary,
    marginTop: tokens.spacing.xs,
    textAlign: 'center',
  },
  title: {
    ...typography.h1,
    color: tokens.colors.text.primary,
    textAlign: 'center',
  },
});
