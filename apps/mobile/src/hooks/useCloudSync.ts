import { useEffect } from 'react';
import { AppState } from 'react-native';
import { SignatureStatus, SyncStatus } from '@signature/shared/types';
import { useAccountStore } from '@/store/account-store';
import { useFansStore } from '@/store/fans-store';
import { useSignaturesStore } from '@/store/signatures-store';

/** Long enough to let a name be typed. */
const DELAY = 2000;

const hasChangesToSend = () =>
  useSignaturesStore
    .getState()
    .signatures.some(
      ({ status, syncStatus }) =>
        status === SignatureStatus.SoftDeleted ||
        syncStatus !== SyncStatus.Synced
    );

/** Sync when the app opens, comes back, and after each change. */
export const useCloudSync = () => {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const { restore, sync } = useAccountStore.getState();

    // Known only once the account was looked for: erasing must wait for it
    let isAccountKnown = false;
    const removeExpired = async () => {
      if (isAccountKnown && !useAccountStore.getState().account) {
        await useSignaturesStore.getState().removeExpired(new Date());
      }
    };

    void (async () => {
      await useSignaturesStore.getState().loadSignatures();
      await restore();
      isAccountKnown = true;
      await removeExpired();
    })().catch((error) => console.error('Restore account error:', error));

    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void sync();
        void removeExpired();
        // The fans may have opened while the app slept
        void useFansStore.getState().load();
      }
    });
    const stopListening = useSignaturesStore.subscribe((state, previous) => {
      if (
        state.signatures !== previous.signatures &&
        useAccountStore.getState().account &&
        hasChangesToSend()
      ) {
        clearTimeout(timer);
        timer = setTimeout(() => void sync(), DELAY);
      }
    });

    return () => {
      clearTimeout(timer);
      appState.remove();
      stopListening();
    };
  }, []);
};
