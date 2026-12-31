// A short message for the page the fan is about to reach

import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { create } from 'zustand';

export const useFlashStore = create<{ text: string | null }>(() => ({
  text: null,
}));

export const flash = (text: string) => useFlashStore.setState({ text });

/** Shows what was left for this page, once. */
export const useFlash = (show: (text: string) => void) =>
  useFocusEffect(
    useCallback(() => {
      const { text } = useFlashStore.getState();
      if (text) {
        useFlashStore.setState({ text: null });
        show(text);
      }
    }, [show])
  );
