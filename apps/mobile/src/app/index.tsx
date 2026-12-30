// The app opens on the selfie button. The account is optional.

import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { hydrateAuthStore } from '@/store/authStore';

export default function Index() {
  useEffect(() => {
    void hydrateAuthStore();
  }, []);

  return <Redirect href="/(tabs)" />;
}
