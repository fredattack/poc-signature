// The free version: ads, and three autographs. All of it is
// off until signIdol+ can be bought, so that an ad never comes without its way out.

import { FREE_AUTOGRAPHS, HAS_FREE_VERSION, OPENING_AD } from '@/constants/app';
import { useAdSwitchStore } from '@/store/ad-switch-store';
import { useFreeStore } from '@/store/free-store';
import { usePlusStore } from '@/store/plus-store';
import { useSignaturesStore } from '@/store/signatures-store';

/** Is this fan on the free version, now that there is a paid one? */
export const useIsFree = (): boolean =>
  usePlusStore(({ isPlus }) => HAS_FREE_VERSION && !isPlus);

/** The ad of the wall needs a yes of the fan, and leaves with signIdol+. */
export const useHasAd = (): boolean => {
  const isAdAllowed = useFreeStore((state) => state.isAdAllowed === true);
  const isOn = useAdSwitchStore((state) => state.wall);
  return useIsFree() && isAdAllowed && isOn;
};

/** Is it time for the ad in full page? */
export const isOpeningAdDue = (now: number): boolean => {
  const { isAdAllowed, openingAdAt } = useFreeStore.getState();
  return (
    HAS_FREE_VERSION &&
    !usePlusStore.getState().isPlus &&
    useAdSwitchStore.getState().opening &&
    isAdAllowed === true &&
    useSignaturesStore.getState().getActiveSignatures().length >=
      OPENING_AD.autographs &&
    // A clock set back must not stop the ads for good
    (openingAdAt === null ||
      Math.abs(now - openingAdAt) >= OPENING_AD.hours * 3_600_000)
  );
};

/** All that the ad in full page depends on was read from the phone. */
export const useIsOpeningAdKnown = (): boolean => {
  const isFreeLoaded = useFreeStore((state) => state.isLoaded);
  const isPlusLoaded = usePlusStore((state) => state.isLoaded);
  const isSwitchLoaded = useAdSwitchStore((state) => state.isLoaded);
  const isWallLoaded = useSignaturesStore((state) => state.isLoaded);
  return (
    !HAS_FREE_VERSION ||
    (isFreeLoaded && isPlusLoaded && isSwitchLoaded && isWallLoaded)
  );
};

/** No more place on the wall without signIdol+. */
export const isWallFull = (): boolean =>
  HAS_FREE_VERSION &&
  !usePlusStore.getState().isPlus &&
  useSignaturesStore.getState().getActiveSignatures().length >= FREE_AUTOGRAPHS;
