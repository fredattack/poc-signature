/**
 * MFA Setup Screen
 *
 * Screen for setting up Multi-Factor Authentication with QR code,
 * secret key, and backup codes.
 */

import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/authStore';
import {
  AuthButton,
  AuthInput,
  ErrorMessage,
  LoadingOverlay,
} from '@/components/auth';
import { typography } from '@/constants/typography';
import { fonts, tokens } from '@/theme/tokens';
import { MFASetupData } from '@signature/shared/types';
import { validateMFACode } from '@signature/shared/utils';

export default function MFASetupScreen() {
  const router = useRouter();
  const { setupMFA, enableMFA, isLoading, error, clearError } = useAuthStore();

  const [mfaData, setMfaData] = useState<MFASetupData | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);

  useEffect(() => {
    void loadMFASetup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMFASetup = async () => {
    try {
      const data = await setupMFA();
      setMfaData(data);
    } catch (err) {
      console.error('MFA setup error:', err);
    }
  };

  const handleCopySecret = async () => {
    if (mfaData?.secret) {
      await Clipboard.setStringAsync(mfaData.secret);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handleCopyBackupCode = async (code: string) => {
    await Clipboard.setStringAsync(code);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleEnable = async () => {
    // Validate code
    const error = validateMFACode(verificationCode);
    if (error) {
      setCodeError(error);
      return;
    }

    try {
      await enableMFA(verificationCode);
      router.back();
    } catch (err) {
      console.error('Enable MFA error:', err);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Configurer MFA</Text>
        <Text style={styles.subtitle}>
          Sécurisez votre compte avec l&apos;authentification à deux facteurs
        </Text>

        {mfaData && (
          <>
            {/* QR Code */}
            <View style={styles.qrContainer}>
              <Text style={styles.sectionTitle}>1. Scannez ce QR code</Text>
              <Text style={styles.instruction}>
                Utilisez une app d&apos;authentification (Google Authenticator,
                Authy, etc.)
              </Text>

              <View style={styles.qrCode}>
                <Image
                  source={{ uri: mfaData.qr_code_url }}
                  style={styles.qrImage}
                  resizeMode="contain"
                />
              </View>
            </View>

            {/* Secret Key */}
            <View style={styles.secretContainer}>
              <Text style={styles.sectionTitle}>
                2. Ou entrez cette clé manuellement
              </Text>
              <Pressable
                style={styles.secretBox}
                onPress={() => void handleCopySecret()}
                accessibilityLabel="Copy secret key"
                accessibilityHint="Double tap to copy"
              >
                <Text style={styles.secretText}>{mfaData.secret}</Text>
                <Text style={styles.copyHint}>Appuyez pour copier</Text>
              </Pressable>
            </View>

            {/* Verification Code */}
            <View style={styles.verificationContainer}>
              <Text style={styles.sectionTitle}>
                3. Entrez le code de vérification
              </Text>
              <AuthInput
                label="Code de vérification"
                value={verificationCode}
                onChangeText={(text) => {
                  setVerificationCode(text);
                  setCodeError(null);
                }}
                placeholder="000000"
                keyboardType="number-pad"
                maxLength={6}
                error={codeError || undefined}
              />
            </View>

            {/* Backup Codes */}
            <View style={styles.backupCodesContainer}>
              <Text style={styles.sectionTitle}>Codes de secours</Text>
              <Text style={styles.instruction}>
                Conservez ces codes en lieu sûr. Vous pouvez les utiliser si
                vous perdez l&apos;accès à votre app d&apos;authentification.
              </Text>

              <View style={styles.backupCodesList}>
                {mfaData.backup_codes.map((code, index) => (
                  <Pressable
                    key={index}
                    style={styles.backupCodeItem}
                    onPress={() => void handleCopyBackupCode(code)}
                  >
                    <Text style={styles.backupCodeText}>{code}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Enable Button */}
            <AuthButton
              title="Activer MFA"
              onPress={() => void handleEnable()}
              variant="primary"
              loading={isLoading}
              disabled={isLoading || !verificationCode}
            />
          </>
        )}
      </ScrollView>

      <LoadingOverlay
        visible={isLoading && !mfaData}
        message="Configuration MFA..."
      />
      <ErrorMessage
        message={error || ''}
        visible={!!error}
        onDismiss={clearError}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backupCodeItem: {
    alignItems: 'center',
    backgroundColor: tokens.colors.surface.card,
    borderColor: tokens.colors.border.contour,
    borderRadius: tokens.radii.mild,
    borderWidth: tokens.contour.thin,
    flex: 1,
    marginBottom: tokens.spacing.xs,
    minWidth: '48%',
    padding: tokens.spacing.sm,
  },
  backupCodeText: {
    color: tokens.colors.text.primary,
    fontFamily: 'monospace',
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    letterSpacing: typography.body.letterSpacing,
    lineHeight: typography.body.lineHeight,
  },
  backupCodesContainer: {
    marginBottom: tokens.spacing.lg,
  },
  backupCodesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing.xs,
    marginTop: tokens.spacing.sm,
  },
  container: {
    backgroundColor: tokens.colors.surface.background,
    flex: 1,
  },
  content: {
    padding: tokens.spacing.lg,
  },
  copyHint: {
    color: tokens.colors.text.tertiary,
    fontFamily: fonts.regular,
    fontSize: typography.legal.fontSize,
    letterSpacing: typography.legal.letterSpacing,
    lineHeight: typography.legal.lineHeight,
    marginTop: tokens.spacing.micro,
  },
  instruction: {
    ...typography.bodySmall,
    color: tokens.colors.text.secondary,
    marginTop: tokens.spacing.xs,
  },
  qrCode: {
    alignItems: 'center',
    backgroundColor: tokens.colors.surface.card,
    borderRadius: tokens.radii.generous,
    marginTop: tokens.spacing.md,
    padding: tokens.spacing.md,
  },
  qrContainer: {
    marginBottom: tokens.spacing.lg,
  },
  qrImage: {
    height: 200,
    width: 200,
  },
  scrollView: {
    flex: 1,
  },
  secretBox: {
    backgroundColor: tokens.colors.surface.card,
    borderColor: tokens.colors.border.contour,
    borderRadius: tokens.radii.regular,
    borderWidth: tokens.contour.thin,
    marginTop: tokens.spacing.sm,
    padding: tokens.spacing.md,
  },
  secretContainer: {
    marginBottom: tokens.spacing.lg,
  },
  secretText: {
    color: tokens.colors.text.primary,
    fontFamily: 'monospace',
    fontSize: typography.bodyLarge.fontSize,
    fontWeight: '600',
    letterSpacing: typography.bodyLarge.letterSpacing,
    lineHeight: typography.bodyLarge.lineHeight,
    textAlign: 'center',
  },
  sectionTitle: {
    ...typography.h4,
    color: tokens.colors.text.primary,
  },
  subtitle: {
    ...typography.body,
    color: tokens.colors.text.secondary,
    marginBottom: tokens.spacing.lg,
  },
  title: {
    ...typography.h2,
    color: tokens.colors.text.primary,
    marginBottom: tokens.spacing.xs,
  },
  verificationContainer: {
    marginBottom: tokens.spacing.lg,
  },
});
