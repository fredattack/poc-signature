// Tab navigator configuration with theme tokens

import React from 'react';
import { Tabs } from 'expo-router';
import { fonts, useThemeTokens } from '@signature/ui/theme';
import { Icon } from '@/components/ui/Icon';
import { t } from '@/i18n';

export default function TabsLayout() {
  const { colors, tokens } = useThemeTokens();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand.primary,
        tabBarInactiveTintColor: colors.text.secondary,
        tabBarStyle: {
          backgroundColor: colors.surface.card,
          borderTopColor: colors.border.contour,
          borderTopWidth: tokens.contour.thin,
          height: tokens.layout.tabBarHeight,
          paddingBottom: 4,
          paddingTop: 4,
        },
        tabBarIconStyle: {
          marginTop: 0,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.semibold,
          fontSize: tokens.typography.caption.fontSize,
          letterSpacing: tokens.typography.caption.letterSpacing,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color, size }) => (
            <Icon name="house" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="gallery"
        options={{
          title: t('tabs.gallery'),
          tabBarIcon: ({ color, size }) => (
            <Icon name="books" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('tabs.settings'),
          tabBarIcon: ({ color, size }) => (
            <Icon name="gear" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
