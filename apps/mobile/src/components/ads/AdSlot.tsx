// The ad at the bottom of the wall, with its way out

import React, { useCallback } from 'react';
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { TextLink } from '@/components/design/Buttons';
import { Text, View } from '@/components/design/native';
import { t } from '@/i18n';
import { useHasAd, useIsFree } from '@/lib/free-version';
import { useAdSwitchStore } from '@/store/ad-switch-store';
import { useFreeStore } from '@/store/free-store';

/** Size of a standard banner. */
export const AD_WIDTH = 320;
const AD_HEIGHT = 50;

export const AdSlot = ({ style }: { style?: StyleProp<ViewStyle> }) => {
  const router = useRouter();
  const isFree = useIsFree();
  const hasAd = useHasAd();
  const { isAdAllowed, isLoaded } = useFreeStore();
  const isAnyOn = useAdSwitchStore(({ wall, opening }) => wall || opening);
  const isAsking = isFree && isAnyOn && isLoaded && isAdAllowed === null;

  // Asked in front of the wall, and before any ad
  useFocusEffect(
    useCallback(() => {
      if (isAsking) {
        router.push('/ad-choice');
      }
    }, [isAsking, router])
  );

  if (!hasAd) {
    return null;
  }
  return (
    <View style={[styles.slot, style]}>
      <Text style={styles.label}>{t('ads.label')}</Text>
      {/* Stands for the banner until an ad service is chosen */}
      <View style={styles.banner}>
        <Text style={styles.sample} numberOfLines={1} adjustsFontSizeToFit>
          {t('ads.sample')}
        </Text>
      </View>
      <TextLink
        title={t('ads.remove')}
        color={palette.blanc}
        onPress={() =>
          router.push({ pathname: '/plus', params: { reason: 'ads' } })
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    alignItems: 'center',
    backgroundColor: palette.creme,
    borderRadius: 8,
    height: AD_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: 12,
    width: AD_WIDTH,
  },
  label: {
    color: palette.indigoClair,
    fontFamily: fonts.semibold,
    fontSize: 12,
    marginBottom: 4,
  },
  sample: {
    color: palette.mousse,
    fontFamily: fonts.semibold,
    fontSize: 15,
  },
  slot: {
    alignItems: 'center',
    alignSelf: 'center',
    width: AD_WIDTH,
  },
});
