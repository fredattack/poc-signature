import React from 'react';
import { Tabs } from 'expo-router/js-tabs';
import { FloatingBar } from '@/components/design/FloatingBar';

/** The gallery is first in the bar, but the app opens on the big button. */
export const unstable_settings = { initialRouteName: 'index' };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingBar {...props} />}
    >
      <Tabs.Screen name="gallery" />
      <Tabs.Screen name="index" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
