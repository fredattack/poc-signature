// What a fan of the free version was asked, and answered

import { create } from 'zustand';
import { asyncStorage } from '@/services/storage/async-storage';

const KEY = 'free-version';

/** Ads chosen from what the fan likes, or the same for everybody. */
export type AdChoice = 'personal' | 'plain';

interface Answers {
  /** `null` until the question is answered: no ad is shown before. */
  adChoice: AdChoice | null;
  /** signIdol+ was offered once, when the wall got full. */
  isPlusOffered: boolean;
}

interface FreeState extends Answers {
  isLoaded: boolean;
  load: () => Promise<void>;
  chooseAds: (adChoice: AdChoice) => void;
  markPlusOffered: () => void;
}

export const useFreeStore = create<FreeState>((set, get) => {
  const save = (changes: Partial<Answers>) => {
    const { adChoice, isPlusOffered } = { ...get(), ...changes };
    set(changes);
    void asyncStorage.set(KEY, { adChoice, isPlusOffered });
  };

  return {
    adChoice: null,
    isPlusOffered: false,
    isLoaded: false,
    load: async () =>
      set({
        ...((await asyncStorage.get<Answers>(KEY)) ?? {}),
        isLoaded: true,
      }),
    chooseAds: (adChoice) => save({ adChoice }),
    markPlusOffered: () => save({ isPlusOffered: true }),
  };
});
