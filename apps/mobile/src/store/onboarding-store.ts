// What this phone has already shown: the welcome screens, and the account

import { create } from 'zustand';
import { asyncStorage } from '@/services/storage/async-storage';

const KEY = 'onboarding';

interface Progress {
  /** The welcome screens were seen to the end, or left on purpose. */
  isDone: boolean;
  /** The account was offered once, after the first try. */
  isAccountOffered: boolean;
}

interface OnboardingState extends Progress {
  isLoaded: boolean;
  load: () => Promise<void>;
  finish: () => void;
  markAccountOffered: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set, get) => {
  const save = (changes: Partial<Progress>) => {
    const { isDone, isAccountOffered } = { ...get(), ...changes };
    set(changes);
    void asyncStorage.set(KEY, { isDone, isAccountOffered });
  };

  return {
    isDone: false,
    isAccountOffered: false,
    isLoaded: false,
    load: async () =>
      set({
        ...((await asyncStorage.get<Progress>(KEY)) ?? {}),
        isLoaded: true,
      }),
    finish: () => save({ isDone: true }),
    markAccountOffered: () => save({ isDone: true, isAccountOffered: true }),
  };
});
