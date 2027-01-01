import React, { useEffect } from 'react';
import { useNavigation, useSegments } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { FloatingBar } from '@/components/design/FloatingBar';

/** The gallery is first in the bar, but the app opens on the big button. */
export const unstable_settings = { initialRouteName: 'index' };

export default function TabsLayout() {
  const navigation = useNavigation();
  const [group, page] = useSegments() as string[];

  // Only the wall is dark
  useEffect(() => {
    if (group === '(tabs)') {
      navigation.setOptions({
        statusBarStyle: page === 'gallery' ? 'light' : 'dark',
      });
    }
  }, [group, navigation, page]);

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingBar {...props} />}
    >
      <Tabs.Screen name="gallery" />
      <Tabs.Screen name="index" />
      {/* Always here, so that the bar never loses its place; the bar hides it */}
      <Tabs.Screen name="fans" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
