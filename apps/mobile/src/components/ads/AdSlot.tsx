// The ad at the bottom of the wall, with its way out. Google sends the texts and
// the picture, and adds its own icon in the top right corner of the slot.

import React, { useCallback, useEffect, useState } from 'react';
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  type NativeAd,
  NativeAdView,
  NativeAsset,
  NativeAssetType,
  NativeMediaAspectRatio,
  NativeMediaView,
  useNativeAd,
} from 'react-native-google-mobile-ads';
import { fonts, palette } from '@signature/ui/theme';
import { TextLink } from '@/components/design/Buttons';
import {
  enlarge,
  Image,
  Text,
  useUnit,
  View,
} from '@/components/design/native';
import { HAS_REAL_ADS } from '@/constants/app';
import { t } from '@/i18n';
import { useHasAd, useIsFree } from '@/lib/free-version';
import { askConsent } from '@/services/ads/consent';
import { AD_REQUEST, AD_UNITS, startAds } from '@/services/ads/google';
import { useAdSwitchStore } from '@/store/ad-switch-store';
import { useFreeStore } from '@/store/free-store';

export const AD_WIDTH = 320;
const PICTURE = 48;

const REQUEST = {
  ...AD_REQUEST,
  aspectRatio: NativeMediaAspectRatio.SQUARE,
};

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
      if (!isAsking) {
        return;
      }
      if (HAS_REAL_ADS) {
        void askConsent();
      } else {
        router.push('/ad-choice');
      }
    }, [isAsking, router])
  );

  return hasAd ? <Loaded style={style} /> : null;
};

/** Without an ad to show, the wall keeps no empty place for it. */
const Loaded = ({ style }: { style?: StyleProp<ViewStyle> }) => {
  const router = useRouter();
  const [isStarted, setIsStarted] = useState(false);
  const { nativeAd } = useNativeAd({
    adUnitId: AD_UNITS.wall,
    requestOptions: REQUEST,
    autoLoad: isStarted,
  });

  useEffect(() => {
    let isLeft = false;
    startAds().then(
      () => !isLeft && setIsStarted(true),
      () => undefined
    );
    return () => {
      isLeft = true;
    };
  }, []);

  if (!nativeAd) {
    return null;
  }
  return (
    <View style={[styles.slot, style]}>
      <Ad ad={nativeAd} />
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

const Ad = ({ ad }: { ad: NativeAd }) => {
  const unit = useUnit();
  const detail = ad.advertiser ?? ad.store ?? ad.body;
  return (
    <NativeAdView nativeAd={ad} style={enlarge(styles.ad, unit)}>
      <Text style={styles.label}>{t('ads.label')}</Text>
      <View style={styles.card}>
        {ad.icon ? (
          <NativeAsset assetType={NativeAssetType.ICON}>
            <Image source={{ uri: ad.icon.url }} style={styles.picture} />
          </NativeAsset>
        ) : (
          <NativeMediaView
            resizeMode="cover"
            style={enlarge(styles.picture, unit)}
          />
        )}
        <View style={styles.texts}>
          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text style={styles.headline} numberOfLines={detail ? 1 : 2}>
              {ad.headline}
            </Text>
          </NativeAsset>
          {detail && (
            <NativeAsset
              assetType={
                ad.advertiser
                  ? NativeAssetType.ADVERTISER
                  : ad.store
                    ? NativeAssetType.STORE
                    : NativeAssetType.BODY
              }
            >
              <Text style={styles.detail} numberOfLines={1}>
                {detail}
              </Text>
            </NativeAsset>
          )}
        </View>
        {ad.callToAction && (
          <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
            <Text style={styles.action} numberOfLines={1}>
              {ad.callToAction}
            </Text>
          </NativeAsset>
        )}
      </View>
    </NativeAdView>
  );
};

const styles = StyleSheet.create({
  action: {
    backgroundColor: palette.ink,
    borderRadius: 14,
    color: palette.blanc,
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 28,
    maxWidth: 110,
    overflow: 'hidden',
    paddingHorizontal: 12,
  },
  ad: {
    width: AD_WIDTH,
  },
  card: {
    alignItems: 'center',
    backgroundColor: palette.creme,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 10,
    padding: 8,
  },
  detail: {
    color: palette.mousse,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
  },
  headline: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 18,
  },
  label: {
    alignSelf: 'center',
    color: palette.indigoClair,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 4,
  },
  picture: {
    borderRadius: 8,
    height: PICTURE,
    width: PICTURE,
  },
  slot: {
    alignItems: 'center',
    alignSelf: 'center',
    width: AD_WIDTH,
  },
  texts: {
    flex: 1,
  },
});
