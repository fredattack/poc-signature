import { isCloudAvailable } from '@/services/cloud/api';
import { useAccountStore } from '@/store/account-store';

/**
 * Without an account, the app is a selfie, a look at it, and the settings. A
 * build without a server has no accounts: everything stays open there.
 */
export const useIsGuest = (): boolean =>
  useAccountStore(({ account }) => isCloudAvailable && account === null);
