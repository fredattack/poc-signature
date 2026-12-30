// All the autographs, the latest first

import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Signature } from '@signature/shared/types';
import { useThemeTokens } from '@signature/ui/theme';
import { EmptyState } from '@/components/shared/EmptyState';
import { SignatureCard } from '@/components/signature/SignatureCard';
import { Icon } from '@/components/ui/Icon';
import { t } from '@/i18n';
import { useActiveSignatures } from '@/store/signatures-store';

export default function GalleryScreen() {
  const router = useRouter();
  const theme = useThemeTokens();
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => createStyles(theme, insets.top),
    [theme, insets.top]
  );
  const signatures = useActiveSignatures();

  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        {t('tabs.gallery')}
      </Text>
      {signatures.length === 0 ? (
        <EmptyState
          icon={
            <Icon name="books" size={64} color={theme.colors.text.tertiary} />
          }
          title={t('home.emptyTitle')}
          description={t('home.emptyText')}
          ctaLabel={t('home.selfie')}
          onCtaPress={() => router.push('/selfie')}
        />
      ) : (
        <FlashList<Signature>
          data={signatures}
          numColumns={2}
          contentContainerStyle={styles.list}
          keyExtractor={({ id }) => id}
          renderItem={({ item }) => (
            <View style={styles.cell}>
              <SignatureCard
                signature={item}
                onPress={() =>
                  router.push({
                    pathname: '/signature-detail',
                    params: { signatureId: item.id },
                  })
                }
              />
            </View>
          )}
        />
      )}
    </View>
  );
}

const createStyles = (
  { colors, tokens }: ReturnType<typeof useThemeTokens>,
  topInset: number
) =>
  StyleSheet.create({
    cell: {
      flex: 1,
      padding: tokens.spacing.xs,
    },
    container: {
      backgroundColor: colors.surface.background,
      flex: 1,
      paddingTop: topInset + tokens.spacing.sm,
    },
    list: {
      paddingBottom: tokens.spacing.xl,
      paddingHorizontal: tokens.spacing.xs,
    },
    title: {
      color: colors.text.primary,
      fontFamily: tokens.typography.headingL.fontFamily,
      fontSize: tokens.typography.headingL.fontSize,
      letterSpacing: tokens.typography.headingL.letterSpacing,
      lineHeight: tokens.typography.headingL.lineHeight,
      paddingBottom: tokens.spacing.xs,
      paddingHorizontal: tokens.spacing.sm,
    },
  });
