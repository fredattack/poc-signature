// The question of Google about the ads, which it requires in Europe. The builds
// for our tests ask our own (`ad-choice`), as they show no real ad.

import { create } from 'zustand';
import {
  AdsConsent,
  type AdsConsentInfo,
  AdsConsentPrivacyOptionsRequirementStatus,
} from 'react-native-google-mobile-ads';
import { HAS_REAL_ADS } from '@/constants/app';
import { useFreeStore } from '@/store/free-store';

interface ConsentState {
  /** Can the fan come back on the answer? Not where Google asks nothing. */
  canChange: boolean;
}

export const useConsentStore = create<ConsentState>(() => ({
  canChange: !HAS_REAL_ADS,
}));

const keepAnswer = async (info: AdsConsentInfo): Promise<void> => {
  useConsentStore.setState({
    canChange:
      info.privacyOptionsRequirementStatus ===
      AdsConsentPrivacyOptionsRequirementStatus.REQUIRED,
  });
  let isAllowed: boolean | null = null;
  if (info.canRequestAds) {
    // Google may still show ads after a no. We promise that there is none.
    isAllowed =
      !(await AdsConsent.getGdprApplies()) ||
      (await AdsConsent.getUserChoices()).storeAndAccessInformationOnDevice;
  }
  useFreeStore.getState().allowAd(isAllowed);
};

/** Without a network, or without a form at Google, the last answer stays. */
const listen = async (asking: Promise<AdsConsentInfo>): Promise<void> => {
  try {
    await keepAnswer(await asking);
  } catch (error) {
    console.warn('No answer about the ads', error);
  }
};

/** At every opening of the app: an answer does not last forever. */
export const refreshConsent = () => listen(AdsConsent.requestInfoUpdate());

export const askConsent = () => listen(AdsConsent.gatherConsent());

export const changeConsent = () => listen(AdsConsent.showPrivacyOptionsForm());
