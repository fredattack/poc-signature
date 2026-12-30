import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useGoTo } from '@/lib/navigation';
import { isCloudAvailable } from '@/services/cloud/api';
import { useAccountStore } from '@/store/account-store';
import { useOnboardingStore } from '@/store/onboarding-store';

/** After the training: the account, offered once, then the home page. */
export const useTrialEnd = () => {
  const router = useRouter();
  const goTo = useGoTo();
  return useCallback(() => {
    const { isAccountOffered, finish } = useOnboardingStore.getState();
    finish();
    if (
      isCloudAvailable &&
      !isAccountOffered &&
      !useAccountStore.getState().account
    ) {
      router.replace({ pathname: '/account', params: { next: 'home' } });
    } else {
      goTo('home');
    }
  }, [goTo, router]);
};
