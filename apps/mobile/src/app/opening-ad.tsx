// Stands for the ad in full page until an ad service is chosen: the service then
// draws its own page. It leads to the home page, never to the wall and its ad.

import React, { useCallback, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { Logo } from '@/components/design/Logo';
import { Pressable, Text, View } from '@/components/design/native';
import { TopBar } from '@/components/design/Pieces';
import { Screen, useStage } from '@/components/design/Screen';
import { Icon } from '@/components/ui/Icon';
import { HAS_FREE_VERSION } from '@/constants/app';
import { t } from '@/i18n';
import { useBackButton } from '@/lib/navigation';
import { useFreeStore } from '@/store/free-store';

export default function OpeningAdScreen() {
  if (!HAS_FREE_VERSION) {
    return <Redirect href="/" />;
  }
  return (
    <Screen background={palette.blanc} isWide>
      <Ad />
    </Screen>
  );
}

const Ad = () => {
  const router = useRouter();
  const { bottom } = useStage();

  useEffect(() => useFreeStore.getState().markOpeningAd(Date.now()), []);

  const goOn = useCallback(() => router.replace('/(tabs)'), [router]);
  useBackButton(goOn);

  return (
    <>
      <TopBar>
        <Logo height={38} />
        <Pressable
          onPress={goOn}
          accessibilityRole="button"
          style={styles.goOn}
        >
          <Text style={styles.goOnText}>{t('ads.goOn')}</Text>
          <Icon name="chevron-right" size={18} weight="bold" />
        </Pressable>
      </TopBar>
      <View style={[styles.ad, { paddingBottom: bottom }]}>
        <Text style={styles.label}>{t('ads.label')}</Text>
        <Text style={styles.sample}>{t('ads.openingSample')}</Text>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  ad: {
    alignItems: 'center',
    backgroundColor: palette.creme,
    flex: 1,
    gap: 16,
    justifyContent: 'center',
    marginTop: 8,
    paddingHorizontal: 28,
  },
  goOn: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    minHeight: 48,
  },
  goOnText: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 16,
  },
  label: {
    borderColor: palette.mousse,
    borderRadius: 4,
    borderWidth: 1,
    color: palette.mousse,
    fontFamily: fonts.semibold,
    fontSize: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  sample: {
    color: palette.mousse,
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 32,
    textAlign: 'center',
  },
});
