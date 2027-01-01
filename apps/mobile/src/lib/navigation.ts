import { useCallback, useEffect } from 'react';
import { BackHandler } from 'react-native';
import { type Href, useNavigation, useRouter } from 'expo-router';
import { isCloudAvailable } from '@/services/cloud/api';
import { isWallFull } from '@/lib/free-version';
import { useAccountStore } from '@/store/account-store';
import { useOnboardingStore } from '@/store/onboarding-store';
import { useSignaturesStore } from '@/store/signatures-store';

/** What can be started: a selfie to sign, or a blank page. */
export type Start = 'star' | 'blank';

/** Where the account screen leads once it is done. */
export type Next = Start | 'home' | 'gallery' | 'fans' | 'settings' | 'code';

const ROUTES: Record<Next, Href> = {
  home: '/(tabs)',
  gallery: '/(tabs)/gallery',
  fans: '/(tabs)/fans',
  settings: '/(tabs)/settings',
  star: '/selfie',
  blank: '/signature-canvas',
  code: '/code',
};

/** Leave everything that is open for one of the main pages. */
export const useGoTo = () => {
  const router = useRouter();
  return useCallback(
    (page: 'home' | 'gallery' | 'fans' | 'settings') => {
      if (router.canDismiss()) {
        router.dismissAll();
      }
      router.replace(ROUTES[page]);
    },
    [router]
  );
};

/** Go on after the account screen. */
export const useGoOn = () => {
  const router = useRouter();
  const goTo = useGoTo();
  return useCallback(
    (next: Next) => {
      if (next === 'star' || next === 'blank') {
        // The account just opened may already have a full wall
        router.replace(
          isWallFull()
            ? { pathname: '/plus', params: { next, reason: 'limit' } }
            : ROUTES[next]
        );
      } else if (next === 'code') {
        router.replace(ROUTES.code);
      } else {
        goTo(next);
      }
    },
    [goTo, router]
  );
};

/** Start an autograph. Without an account, only one can be kept. */
export const useStart = () => {
  const router = useRouter();
  const navigation = useNavigation();
  return useCallback(
    (start: Start) => {
      // Two quick taps must not open two screens
      if (!navigation.isFocused()) {
        return;
      }
      useOnboardingStore.getState().finish();
      const isFull =
        isCloudAvailable &&
        !useAccountStore.getState().account &&
        useSignaturesStore.getState().getActiveSignatures().length > 0;
      if (isFull) {
        router.push({
          pathname: '/account',
          params: { reason: 'limit', next: start },
        });
      } else if (isWallFull()) {
        router.push({
          pathname: '/plus',
          params: { next: start, reason: 'limit' },
        });
      } else {
        router.push(ROUTES[start]);
      }
    },
    [navigation, router]
  );
};

/** The back button of Android does the same as the way out of the screen. */
export const useBackButton = (onBack: () => void) =>
  useEffect(() => {
    const { remove } = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return remove;
  }, [onBack]);
