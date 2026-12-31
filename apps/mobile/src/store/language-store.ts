// The language of the phone, unless another one was chosen in the settings.

import { create } from 'zustand';
import { type Language, LANGUAGES, phoneLanguage, speak } from '@/i18n';
import { asyncStorage } from '@/services/storage/async-storage';

const KEY = 'language';

interface LanguageState {
  language: Language;
  /** `null` follows the phone. */
  choice: Language | null;
  /** The screens wait for it, to never show two languages in a row. */
  isLoaded: boolean;
  load: () => Promise<void>;
  choose: (choice: Language | null) => void;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  language: phoneLanguage,
  choice: null,
  isLoaded: false,
  load: async () => {
    const saved = await asyncStorage.get<Language>(KEY).catch(() => null);
    const choice = saved && LANGUAGES.includes(saved) ? saved : null;
    const language = choice ?? phoneLanguage;
    speak(language);
    set({ choice, isLoaded: true, language });
  },
  choose: (choice) => {
    const language = choice ?? phoneLanguage;
    speak(language);
    set({ choice, language });
    void asyncStorage.set(KEY, choice);
  },
}));
