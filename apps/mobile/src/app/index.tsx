// Initial route handler - checks onboarding status and auth, then redirects

import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { STORAGE_KEYS, getItem } from '@signature/shared/utils';
import { colors } from '@/constants/colors';
import { hydrateAuthStore, useAuthStore } from '@/store/authStore';

export default function Index() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    void checkInitialRoute();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkInitialRoute = async () => {
    try {
      // First, hydrate auth store from persisted storage
      await hydrateAuthStore();

      // Check onboarding status
      const hasCompletedOnboarding =
        (await getItem(STORAGE_KEYS.ONBOARDING_COMPLETED)) === 'true';

      if (!hasCompletedOnboarding) {
        // User hasn't completed onboarding
        router.replace('/onboarding');
      } else {
        // Onboarding completed - check authentication
        const currentAuthState = useAuthStore.getState().isAuthenticated;

        if (currentAuthState) {
          // User is authenticated
          router.replace('/(tabs)');
        } else {
          // User is not authenticated
          router.replace('/(auth)/login');
        }
      }
    } catch (error) {
      console.error('Failed to check initial route:', error);
      // Default to onboarding on error
      router.replace('/onboarding');
    } finally {
      setIsChecking(false);
    }
  };

  if (isChecking) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
  },
});
