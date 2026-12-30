import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import * as Application from 'expo-application';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeTokens } from '@signature/ui/theme';
import { AccountCard } from '@/components/account/AccountCard';
import { Card } from '@/components/ui/Card';
import { t } from '@/i18n';
import { isCloudAvailable } from '@/services/cloud/api';
import { useAccountStore } from '@/store/account-store';

export default function SettingsScreen() {
  const theme = useThemeTokens();
  const insets = useSafeAreaInsets();
  const hasAccount = useAccountStore(({ account }) => account !== null);
  const styles = useMemo(
    () => createStyles(theme, insets.top),
    [theme, insets.top]
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Text style={styles.title} accessibilityRole="header">
        {t('tabs.settings')}
      </Text>
      <Card>
        <Text style={styles.label}>{t('settings.storage')}</Text>
        <Text style={styles.text}>
          {t(hasAccount ? 'settings.savedText' : 'settings.storageText')}
        </Text>
      </Card>
      {isCloudAvailable && <AccountCard />}
      <Card>
        <Text style={styles.label}>{t('settings.version')}</Text>
        <Text style={styles.text}>
          {Application.nativeApplicationVersion} (
          {Application.nativeBuildVersion})
        </Text>
      </Card>
    </ScrollView>
  );
}

const createStyles = (
  { colors, tokens }: ReturnType<typeof useThemeTokens>,
  topInset: number
) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.surface.background,
      flex: 1,
    },
    content: {
      gap: tokens.spacing.sm,
      padding: tokens.spacing.sm,
      paddingTop: topInset + tokens.spacing.sm,
    },
    label: {
      color: colors.text.primary,
      fontFamily: tokens.typography.headingS.fontFamily,
      fontSize: tokens.typography.headingS.fontSize,
      lineHeight: tokens.typography.headingS.lineHeight,
    },
    text: {
      color: colors.text.secondary,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
      lineHeight: tokens.typography.body.lineHeight,
    },
    title: {
      color: colors.text.primary,
      fontFamily: tokens.typography.headingL.fontFamily,
      fontSize: tokens.typography.headingL.fontSize,
      letterSpacing: tokens.typography.headingL.letterSpacing,
      lineHeight: tokens.typography.headingL.lineHeight,
    },
  });
