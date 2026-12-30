/**
 * OAuth Callback Handler
 *
 * Handles OAuth provider callbacks and completes authentication.
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/authStore';
import { LoadingOverlay } from '@/components/auth';
import { typography } from '@/constants/typography';
import { tokens } from '@/theme/tokens';
import { OAuthProvider } from '@signature/shared/types';

export default function OAuthCallbackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    provider?: string;
    code?: string;
    token?: string;
    error?: string;
  }>();
  const { loginWithOAuth } = useAuthStore();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    void handleCallback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCallback = async () => {
    try {
      // Check for errors
      if (params.error) {
        setErrorMessage(`Erreur d'authentification: ${params.error}`);
        setTimeout(() => router.replace('/(auth)/login'), 3000);
        return;
      }

      // Validate provider
      if (!params.provider) {
        setErrorMessage('Provider manquant');
        setTimeout(() => router.replace('/(auth)/login'), 3000);
        return;
      }

      const provider = params.provider as OAuthProvider;

      // Get token (code or token depending on provider)
      const token = params.token ?? params.code;

      if (!token) {
        setErrorMessage('Token manquant');
        setTimeout(() => router.replace('/(auth)/login'), 3000);
        return;
      }

      // Complete OAuth login
      await loginWithOAuth(provider, token);

      // Navigate to main app
      router.replace('/(tabs)');
    } catch (error) {
      console.error('OAuth callback error:', error);
      setErrorMessage(
        error instanceof Error ? error.message : "Erreur d'authentification"
      );
      setTimeout(() => router.replace('/(auth)/login'), 3000);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.content}>
        {errorMessage ? (
          <>
            <Text style={styles.errorTitle}>Erreur</Text>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <Text style={styles.redirectText}>
              Redirection vers la page de connexion...
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.title}>Authentification...</Text>
            <Text style={styles.subtitle}>
              Finalisation de la connexion avec {params.provider}
            </Text>
          </>
        )}
      </View>

      <LoadingOverlay
        visible={!errorMessage}
        message="Authentification en cours..."
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: tokens.colors.surface.background,
    flex: 1,
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: tokens.spacing.lg,
  },
  errorText: {
    ...typography.body,
    color: tokens.colors.feedback.critical,
    marginBottom: tokens.spacing.md,
    textAlign: 'center',
  },
  errorTitle: {
    ...typography.h2,
    color: tokens.colors.feedback.critical,
    marginBottom: tokens.spacing.xs,
    textAlign: 'center',
  },
  redirectText: {
    ...typography.bodySmall,
    color: tokens.colors.text.tertiary,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: tokens.colors.text.secondary,
    textAlign: 'center',
  },
  title: {
    ...typography.h1,
    color: tokens.colors.text.primary,
    marginBottom: tokens.spacing.xs,
    textAlign: 'center',
  },
});
