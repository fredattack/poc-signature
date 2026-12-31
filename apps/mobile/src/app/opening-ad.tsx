// Days with an ad: the app waits a moment for it, and opens without it when it is
// late. The page stands for the ad until the service, which draws its own, is in
// the app. It leads to the home page, never to the wall and its ad.

import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { Logo } from '@/components/design/Logo';
import { Mascot } from '@/components/design/Mascot';
import { Pressable, Text, View } from '@/components/design/native';
import { TopBar } from '@/components/design/Pieces';
import { Screen, useStage } from '@/components/design/Screen';
import { Icon } from '@/components/ui/Icon';
import { HAS_FREE_VERSION, OPENING_AD } from '@/constants/app';
import { t } from '@/i18n';
import { useBackButton } from '@/lib/navigation';
import { comesInTime, loadOpeningAd } from '@/services/ads/opening-ad';
import { useFreeStore } from '@/store/free-store';

export default function OpeningAdScreen() {
  if (!HAS_FREE_VERSION) {
    return <Redirect href="/" />;
  }
  return <OpeningAd />;
}

const OpeningAd = () => {
  const router = useRouter();
  const [isHere, setIsHere] = useState(false);
  const goOn = useCallback(() => router.replace('/(tabs)'), [router]);
  useBackButton(goOn);

  useEffect(() => {
    let isLeft = false;
    void comesInTime(loadOpeningAd(), OPENING_AD.wait).then((isInTime) => {
      if (isLeft) {
        return;
      }
      if (isInTime) {
        // Counted only when it is seen
        useFreeStore.getState().markOpeningAd(Date.now());
        setIsHere(true);
      } else {
        goOn();
      }
    });
    return () => {
      isLeft = true;
    };
  }, [goOn]);

  return isHere ? (
    <Screen background={palette.blanc} isWide>
      <Ad onLeave={goOn} />
    </Screen>
  ) : (
    <Screen background="yellow" center={0.45}>
      <View style={styles.starting}>
        <Mascot size={200} />
        <Logo height={84} outlined />
      </View>
    </Screen>
  );
};

const Ad = ({ onLeave }: { onLeave: () => void }) => {
  const { bottom } = useStage();
  return (
    <>
      <TopBar>
        <Logo height={38} />
        <Pressable
          onPress={onLeave}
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
  starting: {
    alignItems: 'center',
    flex: 1,
    gap: 8,
    justifyContent: 'center',
  },
});
