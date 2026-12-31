// What a fan of the free version was asked, and answered

import { create } from 'zustand';
import { asyncStorage } from '@/services/storage/async-storage';

const KEY = 'free-version';

interface Answers {
  /**
   * May the ad use the technical data of the phone? `null` until the fan
   * answers. No ad is asked for without a yes: showing one uses this data.
   */
  isAdAllowed: boolean | null;
  /** signIdol+ was offered once, when the wall got full. */
  isPlusOffered: boolean;
}

interface FreeState extends Answers {
  isLoaded: boolean;
  load: () => Promise<void>;
  allowAd: (isAdAllowed: boolean) => void;
  markPlusOffered: () => void;
}

export const useFreeStore = create<FreeState>((set, get) => {
  const save = (changes: Partial<Answers>) => {
    const { isAdAllowed, isPlusOffered } = { ...get(), ...changes };
    set(changes);
    void asyncStorage.set(KEY, { isAdAllowed, isPlusOffered });
  };

  return {
    isAdAllowed: null,
    isPlusOffered: false,
    isLoaded: false,
    load: async () =>
      set({
        ...((await asyncStorage.get<Answers>(KEY)) ?? {}),
        isLoaded: true,
      }),
    allowAd: (isAdAllowed) => save({ isAdAllowed }),
    markPlusOffered: () => save({ isPlusOffered: true }),
  };
});
