// The free version: a small ad on the wall, and three autographs. All of it is
// off until signIdol+ can be bought, so that an ad never comes without its way out.

import { FREE_AUTOGRAPHS, HAS_FREE_VERSION } from '@/constants/app';
import { useFreeStore } from '@/store/free-store';
import { usePlusStore } from '@/store/plus-store';
import { useSignaturesStore } from '@/store/signatures-store';

/** Is this fan on the free version, now that there is a paid one? */
export const useIsFree = (): boolean =>
  usePlusStore(({ isPlus }) => HAS_FREE_VERSION && !isPlus);

/** The ad needs a yes of the fan, and leaves with signIdol+. */
export const useHasAd = (): boolean => {
  const isAdAllowed = useFreeStore((state) => state.isAdAllowed === true);
  return useIsFree() && isAdAllowed;
};

/** No more place on the wall without signIdol+. */
export const isWallFull = (): boolean =>
  HAS_FREE_VERSION &&
  !usePlusStore.getState().isPlus &&
  useSignaturesStore.getState().getActiveSignatures().length >= FREE_AUTOGRAPHS;
