// signIdol+, the paid version. It cannot be bought yet: only the builds made for
// our tests can switch it on.

import { create } from 'zustand';
import { HAS_PLUS_TRIAL, SHOWS_ALL } from '@/constants/app';
import { asyncStorage } from '@/services/storage/async-storage';

const KEY = 'plus-trial';

interface PlusState {
  isPlus: boolean;
  isLoaded: boolean;
  load: () => Promise<void>;
  setTrial: (isOn: boolean) => void;
}

export const usePlusStore = create<PlusState>((set) => ({
  isPlus: false,
  isLoaded: false,
  load: async () => {
    // Left on, the trial would hide the ads
    if (HAS_PLUS_TRIAL && !SHOWS_ALL) {
      set({ isPlus: (await asyncStorage.get<boolean>(KEY)) ?? false });
    }
    set({ isLoaded: true });
  },
  setTrial: (isOn) => {
    if (HAS_PLUS_TRIAL) {
      set({ isPlus: isOn });
      void asyncStorage.set(KEY, isOn);
    }
  },
}));
