// The two ads can each be stopped from the server, without a new version

import { create } from 'zustand';
import { asyncStorage } from '@/services/storage/async-storage';
import { api, isCloudAvailable } from '@/services/cloud/api';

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
  // Off until the server says yes; builds without a server are for our tests
  wall: !isCloudAvailable,
  opening: !isCloudAvailable,
  isLoaded: false,
  load: async () => {
    if (!isCloudAvailable) {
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
