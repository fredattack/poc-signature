// Google AdMob. Nothing is sent to Google before the fan said yes.

import { Platform } from 'react-native';
import mobileAds, {
  MaxAdContentRating,
  TestIds,
} from 'react-native-google-mobile-ads';
import { HAS_REAL_ADS } from '@/constants/app';

const OURS = Platform.select({
  ios: {
    wall: 'ca-app-pub-6788632821286728/7189521303',
    opening: 'ca-app-pub-6788632821286728/3748969746',
  },
  default: {
    wall: 'ca-app-pub-6788632821286728/9624112953',
    opening: 'ca-app-pub-6788632821286728/3081444858',
  },
});

/**
 * Our own ads must never be opened by us: Google can close the account for it.
 * So every build shows the test ads of Google, unless it says otherwise.
 */
export const AD_UNITS = HAS_REAL_ADS
  ? OURS
  : { wall: TestIds.NATIVE, opening: TestIds.APP_OPEN };

/** The same ads for everyone: never chosen after the profile of the fan. */
export const AD_REQUEST = { requestNonPersonalizedAdsOnly: true };

let starting: Promise<unknown> | undefined;

/** Only call this when `isAdAllowed` is true. */
export const startAds = (): Promise<unknown> => {
  starting ??= (async () => {
    const ads = mobileAds();
    await ads.setRequestConfiguration({
      // Fans can be 13
      maxAdContentRating: MaxAdContentRating.PG,
      publisherPrivacyPersonalizationState: 'disabled',
    });
    return ads.initialize();
  })().catch((error: unknown) => {
    starting = undefined;
    throw error;
  });
  return starting;
};
