import { useCallback, useEffect } from 'react';
import { useFonts } from 'expo-font';
import { Stack, useFocusEffect } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AnalyticsProvider } from '@/components/analytics/AnalyticsProvider';
import { ScreenTracker } from '@/components/analytics/ScreenTracker';
import { ErrorBoundary } from '@/components/error/ErrorBoundary';
import { HAS_FREE_VERSION, HAS_REAL_ADS } from '@/constants/app';
import { fileSystem } from '@/services/storage/file-system';
import { useCloudSync } from '@/hooks/useCloudSync';
import { refreshConsent } from '@/services/ads/consent';
import { useAdSwitchStore } from '@/store/ad-switch-store';
import { useHasFans } from '@/hooks/useHasFans';
import { useIsGuest } from '@/hooks/useIsGuest';
import { useGoTo } from '@/lib/navigation';
import { useFansStore } from '@/store/fans-store';
import { useFreeStore } from '@/store/free-store';
import { useLanguageStore } from '@/store/language-store';
import { useOnboardingStore } from '@/store/onboarding-store';
import { usePlusStore } from '@/store/plus-store';
import { fontAssets, ThemeProvider } from '@/theme';

// Create QueryClient instance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const NO_SWIPE = [
  'signature-canvas',
  'signature-edit',
  'signed',
  'who',
  'share',
  'account',
  'plus',
  'ad-choice',
];

/** What is done with an autograph: for an account only. */
const ACCOUNT_PAGES = ['share', 'wallpaper-editor', 'wallpaper-ready'];

/** A link to a page that is closed to this person, or that just closed. */
const Closed = () => {
  const goTo = useGoTo();
  useFocusEffect(useCallback(() => goTo('home'), [goTo]));
  return null;
};

function RootLayoutContent() {
  const hasFans = useHasFans();
  const isGuest = useIsGuest();
  const isClosed = (name: string) =>
    name.startsWith('fans/')
      ? !hasFans
      : isGuest && ACCOUNT_PAGES.includes(name);
  const language = useLanguageStore((state) => state.language);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AnalyticsProvider>
            <ScreenTracker />
            {/* The texts are read while drawing: a new language draws all again */}
            <Stack
              key={language}
              screenLayout={({ route, children }) =>
                isClosed(route.name) ? <Closed /> : children
              }
              screenOptions={{ headerShown: false, statusBarStyle: 'dark' }}
            >
              {/* No way back by a swipe: a stroke would trigger it on the
                  signature, and the others have their own way out */}
              {NO_SWIPE.map((name) => (
                <Stack.Screen
                  key={name}
                  name={name}
                  options={{ gestureEnabled: false }}
                />
              ))}
              {/* It follows the picture of the start: it must not slide in */}
              <Stack.Screen
                name="opening-ad"
                options={{ animation: 'fade', gestureEnabled: false }}
              />
            </Stack>
          </AnalyticsProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);

  const isLanguageLoaded = useLanguageStore((state) => state.isLoaded);

  useEffect(() => {
    void useLanguageStore.getState().load();
    void fileSystem.init();
    void useOnboardingStore.getState().load();
    void usePlusStore.getState().load();
    void useFansStore.getState().load();
    const answers = useFreeStore.getState().load();
    if (HAS_FREE_VERSION) {
      const switches = useAdSwitchStore.getState().load();
      if (HAS_REAL_ADS) {
        void Promise.all([answers, switches]).then(() => {
          const { wall, opening } = useAdSwitchStore.getState();
          return wall || opening ? refreshConsent() : undefined;
        });
      }
    }
  }, []);

  useCloudSync();

  // If a font fails to load, show the app with the system font
  if ((!fontsLoaded && !fontError) || !isLanguageLoaded) {
    return null;
  }

  return (
    <ThemeProvider forcedMode="light">
      <RootLayoutContent />
    </ThemeProvider>
  );
}
