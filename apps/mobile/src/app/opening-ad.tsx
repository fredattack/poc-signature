// Days with an ad: the app waits a moment for it, and opens without it when it is
// late. Google shows the ad over this page. After it comes the home page, never
// the wall and its ad.

import React, { useCallback, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Logo } from '@/components/design/Logo';
import { Mascot } from '@/components/design/Mascot';
import { View } from '@/components/design/native';
import { Screen } from '@/components/design/Screen';
import { HAS_FREE_VERSION, OPENING_AD, SHOWS_ALL } from '@/constants/app';
import { comesInTime } from '@/lib/in-time';
import { useBackButton } from '@/lib/navigation';
import { askOpeningAd } from '@/services/ads/opening-ad';
import { useAccountStore } from '@/store/account-store';
import { useFreeStore } from '@/store/free-store';

export default function OpeningAdScreen() {
  if (!HAS_FREE_VERSION) {
    return <Redirect href="/" />;
  }
  return <Starting />;
}

const Starting = () => {
  const router = useRouter();
  const goOn = useCallback(
    () =>
      router.replace(
        SHOWS_ALL && !useAccountStore.getState().account
          ? '/account'
          : '/(tabs)'
      ),
    [router]
  );
  useBackButton(goOn);

  useEffect(() => {
    let isLeft = false;
    const ad = askOpeningAd();
    const run = async () => {
      if ((await comesInTime(ad.loading, OPENING_AD.wait)) && !isLeft) {
        // Counted only when it is seen
        useFreeStore.getState().markOpeningAd(Date.now());
        await ad.show();
      }
    };
    void run()
      .catch(() => undefined)
      .then(() => {
        if (!isLeft) {
          goOn();
        }
      });
    return () => {
      isLeft = true;
      ad.forget();
    };
  }, [goOn]);

  return (
    <Screen background="yellow" center={0.45}>
      <View style={styles.starting}>
        <Mascot size={200} />
        <Logo height={84} outlined />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  starting: {
    alignItems: 'center',
    flex: 1,
    gap: 8,
    justifyContent: 'center',
  },
});
