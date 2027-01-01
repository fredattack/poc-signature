// signIdol+, the paid version. The server opens it, with a code for now, and
// says until when. The phone keeps that date, to know it without a network.

import { create } from 'zustand';
import { asyncStorage } from '@/services/storage/async-storage';

const KEY = 'plus-until';

interface PlusState {
  /** End of signIdol+, as the server wrote it. */
  until: string | null;
  isPlus: boolean;
  isLoaded: boolean;
  load: () => Promise<void>;
  keep: (until: string | null) => void;
  /** Time has passed: it may be over. */
  check: () => void;
}

const isOpen = (until: string | null): boolean =>
  until !== null && new Date(until).getTime() > Date.now();

export const usePlusStore = create<PlusState>((set, get) => ({
  until: null,
  isPlus: false,
  isLoaded: false,
  load: async () => {
    const until = await asyncStorage.get<string>(KEY);
    // The server may have answered first
    set((state) =>
      state.until || !until
        ? { isLoaded: true }
        : { until, isPlus: isOpen(until), isLoaded: true }
    );
  },
  keep: (until) => {
    set({ until, isPlus: isOpen(until) });
    void (until ? asyncStorage.set(KEY, until) : asyncStorage.remove(KEY));
  },
  check: () => set({ isPlus: isOpen(get().until) }),
}));
