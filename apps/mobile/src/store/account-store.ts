// The optional account, and the state of the sync that comes with it

import { create } from 'zustand';
import { asyncStorage } from '@/services/storage/async-storage';
import {
  type Account,
  api,
  ApiError,
  isCloudAvailable,
  type OpenedAccount,
  setSessionLostListener,
} from '@/services/cloud/api';
import type {
  BrowserAnswer,
  BrowserLogin,
} from '@/services/cloud/browser-login';
import { findSavedIds, syncSignatures } from '@/services/cloud/signatures-sync';
import { usePlusStore } from './plus-store';
import { useSignaturesStore } from './signatures-store';

const ACCOUNT_KEY = 'account';

interface AccountState {
  account: Account | null;
  syncState: 'idle' | 'syncing' | 'failed';
  /** Find the account left open on this phone. */
  restore: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (identityToken: string) => Promise<void>;
  loginInBrowser: (name: BrowserLogin, answer: BrowserAnswer) => Promise<void>;
  /** Resolves to the number of autographs left here, not saved online yet. */
  logout: () => Promise<number>;
  deleteAccount: (password?: string) => Promise<void>;
  sync: () => Promise<void>;
}

let running: Promise<void> | null = null;
let isRequestedAgain = false;

export const useAccountStore = create<AccountState>((set, get) => {
  const enter = async ({
    plusUntil,
    ...account
  }: Account & Partial<OpenedAccount>) => {
    if (plusUntil !== undefined) {
      usePlusStore.getState().keep(plusUntil);
    }
    await asyncStorage.set(ACCOUNT_KEY, account);
    await useSignaturesStore.getState().keepForGood();
    set({ account, syncState: 'idle' });
    void get().sync();
  };

  const leave = async () => {
    await asyncStorage.remove(ACCOUNT_KEY);
    usePlusStore.getState().keep(null);
    set({ account: null, syncState: 'idle' });
  };

  setSessionLostListener(() => void leave());

  /** signIdol+ may have been opened, or ended, somewhere else. */
  const readPlus = async ({ id }: Account) => {
    usePlusStore.getState().check();
    const { until } = usePlusStore.getState();
    try {
      const { plusUntil } = await api.me();
      // Unless a code was accepted, or the account left, in the meantime
      if (get().account?.id === id && usePlusStore.getState().until === until) {
        usePlusStore.getState().keep(plusUntil);
      }
    } catch {
      // Without a network, the date kept on the phone is enough
    }
  };

  const syncOnce = async () => {
    const { account } = get();
    if (!account) {
      return;
    }
    void readPlus(account);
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

    loginWithGoogle: async (identityToken) =>
      enter(await api.loginWithGoogle(identityToken)),

    loginInBrowser: async (name, answer) =>
      enter(await api.loginInBrowser(name, answer)),

    logout: async () => {
      const { account } = get();
      const signatures = useSignaturesStore.getState();
      let savedIds: string[] = [];
      if (account) {
        await get().sync();
        try {
          savedIds = await findSavedIds(account.id);
        } catch (error) {
          // Not sure that they are online: all of them stay on the phone
          console.warn('Logout without checking the cloud:', error);
        }
      }
      await leave();
      await running;
      await signatures.forgetSignatures(savedIds);
      await api.logout();
      return signatures.getActiveSignatures().length;
    },

    deleteAccount: async (password) => {
      await api.deleteAccount(password);
      await leave();
      await running;
      const { getAll, forgetSignatures } = useSignaturesStore.getState();
      await forgetSignatures(getAll().map(({ id }) => id));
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
