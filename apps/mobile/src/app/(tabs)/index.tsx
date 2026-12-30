// Home: one big button, then the latest autographs

import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeTokens } from '@signature/ui/theme';
import { SignatureCard } from '@/components/signature/SignatureCard';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { t, tCount } from '@/i18n';
import { useActiveSignatures } from '@/store/signatures-store';

const RECENT = 4;

export default function HomeScreen() {
  const router = useRouter();
  const theme = useThemeTokens();
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => createStyles(theme, insets.top),
    [theme, insets.top]
  );
  const signatures = useActiveSignatures();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title} accessibilityRole="header">
        {t('home.title')}
      </Text>
      <Text style={styles.subtitle}>{t('home.subtitle')}</Text>
      <Button
        title={t('home.selfie')}
        onPress={() => router.push('/selfie')}
        variant="action"
        fullWidth
        icon={<Icon name="camera" size="md" color={theme.colors.text.onDark} />}
      />
      <Button
        title={t('home.withoutPhoto')}
        onPress={() => router.push('/signature-canvas')}
        variant="ghost"
        fullWidth
      />

      {signatures.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.sectionTitle}>{t('home.emptyTitle')}</Text>
          <Text style={styles.emptyText}>{t('home.emptyText')}</Text>
        </View>
      ) : (
        <>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTexts}>
              <Text style={styles.sectionTitle}>{t('home.recent')}</Text>
              <Text style={styles.count}>
                {tCount('home.count', signatures.length)}
              </Text>
            </View>
            <Button
              title={t('home.viewAll')}
              onPress={() => router.push('/(tabs)/gallery')}
              variant="ghost"
              size="small"
            />
          </View>
          <View style={styles.grid}>
            {signatures.slice(0, RECENT).map((signature) => (
              <View key={signature.id} style={styles.cell}>
                <SignatureCard
                  signature={signature}
                  onPress={() =>
                    router.push({
                      pathname: '/signature-detail',
                      params: { signatureId: signature.id },
                    })
                  }
                />
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const createStyles = (
  { colors, tokens }: ReturnType<typeof useThemeTokens>,
  topInset: number
) =>
  StyleSheet.create({
    cell: {
      padding: tokens.spacing.xs,
      width: '50%',
    },
    container: {
      backgroundColor: colors.surface.background,
      flex: 1,
    },
    content: {
      gap: tokens.spacing.xs,
      paddingBottom: tokens.spacing.xl,
      paddingHorizontal: tokens.spacing.sm,
      paddingTop: topInset + tokens.spacing.lg,
    },
    count: {
      color: colors.text.secondary,
      fontFamily: tokens.typography.caption.fontFamily,
      fontSize: tokens.typography.caption.fontSize,
      lineHeight: tokens.typography.caption.lineHeight,
    },
    empty: {
      alignItems: 'center',
      gap: tokens.spacing.xs,
      marginTop: tokens.spacing.lg,
    },
    emptyText: {
      color: colors.text.secondary,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
      lineHeight: tokens.typography.body.lineHeight,
      textAlign: 'center',
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -tokens.spacing.xs,
    },
    sectionHeader: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: tokens.spacing.sm,
    },
    sectionTexts: {
      flex: 1,
    },
    sectionTitle: {
      color: colors.text.primary,
      fontFamily: tokens.typography.headingM.fontFamily,
      fontSize: tokens.typography.headingM.fontSize,
      letterSpacing: tokens.typography.headingM.letterSpacing,
      lineHeight: tokens.typography.headingM.lineHeight,
    },
    subtitle: {
      color: colors.text.secondary,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
      lineHeight: tokens.typography.body.lineHeight,
      marginBottom: tokens.spacing.md,
      textAlign: 'center',
    },
    title: {
      color: colors.text.primary,
      fontFamily: tokens.typography.displayM.fontFamily,
      fontSize: tokens.typography.displayM.fontSize,
      letterSpacing: tokens.typography.displayM.letterSpacing,
      lineHeight: tokens.typography.displayM.lineHeight,
      textAlign: 'center',
    },
  });
