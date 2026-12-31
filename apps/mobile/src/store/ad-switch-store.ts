// The two ads can each be stopped from the server, without a new version

import { create } from 'zustand';
import { asyncStorage } from '@/services/storage/async-storage';
import { HAS_REAL_ADS } from '@/constants/app';
import { api } from '@/services/cloud/api';

const KEY = 'ad-switches';

interface Switches {
  /** The small ad at the bottom of the wall. */
  wall: boolean;
  /** The ad in full page when the app opens. */
  opening: boolean;
}

interface SwitchState extends Switches {
  isLoaded: boolean;
  /** The last known answer is used at once; the new one never delays the app. */
  load: () => Promise<void>;
}

export const useAdSwitchStore = create<SwitchState>((set) => ({
  // Real ads are off until the server says yes; test ads need no leave
  wall: !HAS_REAL_ADS,
  opening: !HAS_REAL_ADS,
  isLoaded: false,
  load: async () => {
    if (!HAS_REAL_ADS) {
      set({ isLoaded: true });
      return;
    }
    set({
      ...((await asyncStorage.get<Switches>(KEY)) ?? {}),
      isLoaded: true,
    });
    try {
      const { wall, opening } = await api.adSwitches();
      const switches = { wall: wall === true, opening: opening === true };
      set(switches);
      void asyncStorage.set(KEY, switches);
    } catch {
      // Without a network, the last known answer stays
    }
  },
}));
