// The Fans tab exists only once the server opens it, without a new version

import { create } from 'zustand';
import { api, isCloudAvailable } from '@/services/cloud/api';
import { asyncStorage } from '@/services/storage/async-storage';

const KEY = 'fans-open';

interface FansState {
  isOpen: boolean;
  /** The last known answer is used at once; the new one never delays the app. */
  load: () => Promise<void>;
}

export const useFansStore = create<FansState>((set, get) => ({
  isOpen: false,
  load: async () => {
    if (!isCloudAvailable) {
      return;
    }
    if (!get().isOpen) {
      set({ isOpen: (await asyncStorage.get<boolean>(KEY)) === true });
    }
    try {
      const isOpen = await api.isFansOpen();
      set({ isOpen });
      void asyncStorage.set(KEY, isOpen);
    } catch {
      // Without a network, the last known answer stays
    }
  },
}));
