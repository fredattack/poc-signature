// The ad in full page, asked for when the app opens. Google draws all of it.

import { AdEventType, AppOpenAd } from 'react-native-google-mobile-ads';
import { AD_REQUEST, AD_UNITS, startAds } from './google';

export interface OpeningAd {
  /** Resolves once the ad can be shown; rejects when there is none. */
  loading: Promise<void>;
  /** Resolves when the fan has left the ad. */
  show: () => Promise<void>;
  forget: () => void;
}

export const askOpeningAd = (): OpeningAd => {
  const ad = AppOpenAd.createForAdRequest(AD_UNITS.opening, AD_REQUEST);
  const loading = startAds().then(
    () =>
      new Promise<void>((resolve, reject) => {
        ad.addAdEventListener(AdEventType.LOADED, () => resolve());
        ad.addAdEventListener(AdEventType.ERROR, reject);
        ad.load();
      })
  );
  return {
    loading,
    show: () =>
      new Promise<void>((resolve, reject) => {
        ad.addAdEventListener(AdEventType.CLOSED, () => resolve());
        ad.addAdEventListener(AdEventType.ERROR, reject);
        ad.show().catch(reject);
      }),
    forget: () => ad.removeAllListeners(),
  };
};
