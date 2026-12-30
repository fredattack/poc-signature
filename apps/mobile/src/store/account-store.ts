// The optional account, and the state of the sync that comes with it

import { create } from 'zustand';
import { asyncStorage } from '@/services/storage/async-storage';
import {
  type Account,
  api,
  ApiError,
  isCloudAvailable,
  setSessionLostListener,
} from '@/services/cloud/api';
import { syncSignatures } from '@/services/cloud/signatures-sync';
import { useSignaturesStore } from './signatures-store';

const ACCOUNT_KEY = 'account';

interface AccountState {
  account: Account | null;
  syncState: 'idle' | 'syncing' | 'failed';
  /** Find the account left open on this phone. */
  restore: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  sync: () => Promise<void>;
}

let running: Promise<void> | null = null;
let isRequestedAgain = false;

export const useAccountStore = create<AccountState>((set, get) => {
  const enter = async (account: Account) => {
    await asyncStorage.set(ACCOUNT_KEY, account);
    set({ account, syncState: 'idle' });
    void get().sync();
  };

  const leave = async () => {
    await asyncStorage.remove(ACCOUNT_KEY);
    set({ account: null, syncState: 'idle' });
  };

  setSessionLostListener(() => void leave());

  const syncOnce = async () => {
    const { account } = get();
    if (!account) {
      return;
    }
    set({ syncState: 'syncing' });
    try {
      await syncSignatures(account.id);
      set({ syncState: 'idle' });
    } catch (error) {
      if (!(error instanceof ApiError)) {
        console.error('Sync error:', error);
      }
      set({ syncState: get().account ? 'failed' : 'idle' });
    }
  };

  return {
    account: null,
    syncState: 'idle',

    restore: async () => {
      if (!isCloudAvailable || !(await api.restoreSession())) {
        return;
      }
      // Kept on the phone, so that the account shows without a network
      const account = await asyncStorage.get<Account>(ACCOUNT_KEY);
      await enter(account ?? (await api.me()));
    },

    login: async (email, password) => enter(await api.login(email, password)),

    register: async (email, password) =>
      enter(await api.register(email, password)),

    logout: async () => {
      await leave();
      await running;
      await api.logout();
    },

    deleteAccount: async (password) => {
      const { account } = get();
      await api.deleteAccount(password);
      await leave();
      await running;
      if (account) {
        await useSignaturesStore.getState().detachFrom(account.id);
      }
    },

    /** One sync at a time; a request made meanwhile runs right after. */
    sync: () => {
      if (running) {
        isRequestedAgain = true;
        return running;
      }
      running = (async () => {
        do {
          isRequestedAgain = false;
          await syncOnce();
        } while (isRequestedAgain && get().syncState === 'idle');
      })().finally(() => {
        running = null;
      });
      return running;
    },
  };
});
