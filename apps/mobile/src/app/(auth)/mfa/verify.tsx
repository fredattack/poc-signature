/**
 * MFA Verification Screen
 *
 * Screen for verifying MFA code during login.
 */

import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/authStore';
import {
  AuthButton,
  ErrorMessage,
  LoadingOverlay,
  MFACodeInput,
} from '@/components/auth';
import { typography } from '@/constants/typography';
import { tokens } from '@/theme/tokens';

export default function MFAVerifyScreen() {
  const router = useRouter();
  const { verifyMFA, isLoading, error, clearError } = useAuthStore();

  const [code, setCode] = useState('');

  const handleVerify = async () => {
    if (code.length !== 6) return;

    try {
      await verifyMFA(code);
      // Navigate to main app
      router.replace('/(tabs)');
    } catch (err) {
      console.error('MFA verify error:', err);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <Text style={styles.title}>Vérification MFA</Text>
        <Text style={styles.subtitle}>
          Entrez le code de vérification depuis votre app
          d&apos;authentification
        </Text>

        <MFACodeInput value={code} onChangeText={setCode} autoFocus />

        <AuthButton
          title="Vérifier"
          onPress={() => void handleVerify()}
          variant="primary"
          loading={isLoading}
          disabled={isLoading || code.length !== 6}
          style={styles.verifyButton}
        />

        <AuthButton
          title="Utiliser un code de secours"
          onPress={() => {
            // TODO: Implement backup code flow
          }}
          variant="ghost"
        />
      </View>

      <LoadingOverlay visible={isLoading} message="Vérification..." />
      <ErrorMessage
        message={error || ''}
        visible={!!error}
        onDismiss={clearError}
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
    flex: 1,
    justifyContent: 'center',
    padding: tokens.spacing.lg,
  },
  subtitle: {
    ...typography.body,
    color: tokens.colors.text.secondary,
    marginBottom: tokens.spacing.xl,
    textAlign: 'center',
  },
  title: {
    ...typography.h1,
    color: tokens.colors.text.primary,
    marginBottom: tokens.spacing.xs,
    textAlign: 'center',
  },
  verifyButton: {
    marginBottom: tokens.spacing.md,
  },
});
