import React, { useEffect } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { enlarge, Pressable, Text, Unit, useUnit, View } from './native';
import { useScale } from './Screen';
import { type Href, useRouter } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, palette } from '@signature/ui/theme';
import { Icon, type IconName } from '@/components/ui/Icon';
import { useHaptics } from '@/hooks/useHaptics';
import { t, type TranslationKey } from '@/i18n';
import { useStart } from '@/lib/navigation';

const WIDTH = 348;
const STEP = 132;
const CIRCLE = 96;

const TABS: Record<string, { icon: IconName; label: TranslationKey }> = {
  gallery: { icon: 'images', label: 'tabs.gallery' },
  index: { icon: 'camera', label: 'tabs.home' },
  settings: { icon: 'gear', label: 'tabs.settings' },
};

const ROUTES: Record<string, Href> = {
  gallery: '/(tabs)/gallery',
  index: '/(tabs)',
  settings: '/(tabs)/settings',
};

/** Where the bar sits, and the room it takes at the bottom of a page. */
export const useBarSpace = () => {
  const insets = useSafeAreaInsets();
  const unit = useUnit();
  const bottom = Platform.OS === 'ios' ? 26 : insets.bottom / unit + 12;
  return { bottom, height: bottom + 70 + 14 };
};

/** Three pages; the pink circle slides to the current one. */
export const FloatingBar = ({ state }: BottomTabBarProps) => (
  <Unit value={useScale().unit}>
    <Bar state={state} />
  </Unit>
);

const Bar = ({ state }: Pick<BottomTabBarProps, 'state'>) => {
  const unit = useUnit();
  const { bottom } = useBarSpace();
  const haptics = useHaptics();
  const router = useRouter();
  const start = useStart();
  const position = useSharedValue(state.index * STEP * unit);

  useEffect(() => {
    position.value = withTiming(state.index * STEP * unit, {
      duration: 420,
      easing: Easing.bezier(0.3, 0.7, 0.3, 1),
    });
  }, [position, state.index, unit]);

  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value }],
  }));

  const open = (index: number) => {
    const route = state.routes[index];
    if (!route) {
      return;
    }
    haptics.triggerSelection();
    if (index !== state.index) {
      router.navigate(ROUTES[route.name] ?? '/(tabs)');
    } else if (route.name === 'index') {
      // Already there: the circle does what the big button does
      start('star');
    }
  };

  const current = TABS[state.routes[state.index]?.name ?? 'index'];

  return (
    <View style={[styles.place, { bottom }]} pointerEvents="box-none">
      <View style={styles.bar} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          const isCurrent = index === state.index;
          return (
            tab && (
              <Pressable
                key={route.key}
                onPress={() => open(index)}
                style={styles.tab}
                accessibilityRole="tab"
                accessibilityState={{ selected: isCurrent }}
                accessibilityLabel={t(tab.label)}
              >
                {!isCurrent && (
                  <>
                    <Icon
                      name={tab.icon}
                      size={24}
                      weight="bold"
                      color={palette.ink}
                    />
                    <Text style={styles.label}>{t(tab.label)}</Text>
                  </>
                )}
              </Pressable>
            )
          );
        })}
      </View>
      {current && (
        <Animated.View style={[enlarge(styles.circlePlace, unit), slide]}>
          <Pressable
            onPress={() => open(state.index)}
            style={({ pressed }) => [
              styles.circle,
              pressed && { backgroundColor: palette.roseFonce },
            ]}
            accessible={false}
            importantForAccessibility="no-hide-descendants"
          >
            <Icon
              name={current.icon}
              size={32}
              weight="bold"
              color={palette.blanc}
            />
            <Text style={styles.currentLabel} numberOfLines={1}>
              {t(current.label)}
            </Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderRadius: 999,
    borderWidth: 4,
    flexDirection: 'row',
    height: 70,
    justifyContent: 'center',
    width: WIDTH,
  },
  circle: {
    alignItems: 'center',
    backgroundColor: palette.rose,
    borderColor: palette.ink,
    borderRadius: 999,
    borderWidth: 4,
    gap: 2,
    height: CIRCLE,
    justifyContent: 'center',
    width: CIRCLE,
  },
  circlePlace: {
    bottom: -13,
    left: -6,
    position: 'absolute',
  },
  currentLabel: {
    color: palette.blanc,
    fontFamily: fonts.displayBlack,
    fontSize: 15,
    letterSpacing: -0.3,
  },
  label: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  place: {
    alignSelf: 'center',
    position: 'absolute',
    width: WIDTH,
  },
  tab: {
    alignItems: 'center',
    gap: 3,
    height: '100%',
    justifyContent: 'center',
    width: 116,
  },
});
