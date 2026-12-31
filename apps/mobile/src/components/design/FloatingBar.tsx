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
import { useFansStore } from '@/store/fans-store';

const WIDTH = 348;
/** With three pages, or four once the Fans tab is open. */
const SIZES = {
  3: { tab: 116, step: 132, circle: 96 },
  4: { tab: 84, step: 88, circle: 92 },
} as const;
/** Held sideways, the bar stands on the right. */
const SIDE_WIDTH = 68;
const SIDE_SIZES = {
  3: { height: 264, circle: 84 },
  4: { height: 312, circle: 78 },
} as const;
const SIDE_MARGIN = 10;

const TABS: Record<string, { icon: IconName; label: TranslationKey }> = {
  gallery: { icon: 'images', label: 'tabs.gallery' },
  index: { icon: 'camera', label: 'tabs.home' },
  fans: { icon: 'users', label: 'tabs.fans' },
  settings: { icon: 'gear', label: 'tabs.settings' },
};

const ROUTES: Record<string, Href> = {
  gallery: '/(tabs)/gallery',
  index: '/(tabs)',
  fans: '/(tabs)/fans',
  settings: '/(tabs)/settings',
};

/** Where the bar sits, and the room it takes at the bottom of a page. */
export const useBarSpace = () => {
  const insets = useSafeAreaInsets();
  const unit = useUnit();
  const { isLying } = useScale();
  if (isLying) {
    return { bottom: 0, height: Math.max(insets.bottom, 12) };
  }
  const bottom = Platform.OS === 'ios' ? 26 : insets.bottom / unit + 12;
  return { bottom, height: bottom + 70 + 14 };
};

/** Width the standing bar takes on the right; 0 when it is at the bottom. */
export const useSideBar = () =>
  useScale().isLying ? SIDE_WIDTH + SIDE_MARGIN * 3 : 0;

/** The main pages; the pink circle slides to the current one. */
export const FloatingBar = ({ state }: BottomTabBarProps) => (
  <Unit value={useScale().unit}>
    <Bar state={state} />
  </Unit>
);

const Bar = ({ state }: Pick<BottomTabBarProps, 'state'>) => {
  const hasFans = useFansStore(({ isOpen }) => isOpen);
  const routes = state.routes.filter(({ name }) => name !== 'fans' || hasFans);
  const currentKey = state.routes[state.index]?.key;
  const currentIndex = Math.max(
    0,
    routes.findIndex(({ key }) => key === currentKey)
  );
  const count = hasFans ? 4 : 3;
  const { tab: tabWidth, step: flatStep, circle } = SIZES[count];
  const { height: sideHeight, circle: sideCircle } = SIDE_SIZES[count];
  const sideStep = (sideHeight - 8) / count;
  const unit = useUnit();
  const { bottom } = useBarSpace();
  const { isLying } = useScale();
  const insets = useSafeAreaInsets();
  const step = (isLying ? sideStep : flatStep) * unit;
  const haptics = useHaptics();
  const router = useRouter();
  const start = useStart();
  const position = useSharedValue(currentIndex * step);

  useEffect(() => {
    position.value = withTiming(currentIndex * step, {
      duration: 420,
      easing: Easing.bezier(0.3, 0.7, 0.3, 1),
    });
  }, [currentIndex, position, step]);

  const slide = useAnimatedStyle(() => ({
    transform: [
      isLying ? { translateY: position.value } : { translateX: position.value },
    ],
  }));

  const open = (index: number) => {
    const route = routes[index];
    if (!route) {
      return;
    }
    haptics.triggerSelection();
    if (index !== currentIndex) {
      router.navigate(ROUTES[route.name] ?? '/(tabs)');
    } else if (route.name === 'index') {
      // Already there: the circle does what the big button does
      start('star');
    }
  };

  const current = TABS[routes[currentIndex]?.name ?? 'index'];

  return (
    <View
      style={
        isLying
          ? [
              styles.sidePlace,
              {
                height: sideHeight,
                marginTop: -sideHeight / 2,
              },
              { right: Math.max(insets.right / unit, 20) + SIDE_MARGIN },
            ]
          : [styles.place, { bottom }]
      }
      pointerEvents="box-none"
    >
      <View
        style={[
          styles.bar,
          isLying && [styles.sideBar, { height: sideHeight }],
        ]}
        accessibilityRole="tablist"
      >
        {routes.map((route, index) => {
          const tab = TABS[route.name];
          const isCurrent = index === currentIndex;
          return (
            tab && (
              <Pressable
                key={route.key}
                onPress={() => open(index)}
                style={[
                  styles.tab,
                  { width: tabWidth },
                  isLying && [styles.sideTab, { height: sideStep }],
                ]}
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
                    <Text
                      style={[styles.label, isLying && styles.sideLabel]}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                    >
                      {t(tab.label)}
                    </Text>
                  </>
                )}
              </Pressable>
            )
          );
        })}
      </View>
      {current && (
        <Animated.View
          style={[
            enlarge(
              isLying
                ? [
                    styles.sideCircle,
                    {
                      left: (SIDE_WIDTH - sideCircle) / 2,
                      top: 4 + (sideStep - sideCircle) / 2,
                    },
                  ]
                : styles.circlePlace,
              unit
            ),
            slide,
          ]}
        >
          <Pressable
            onPress={() => open(currentIndex)}
            style={({ pressed }) => [
              styles.circle,
              {
                height: isLying ? sideCircle : circle,
                width: isLying ? sideCircle : circle,
              },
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
            <Text
              style={[styles.currentLabel, isLying && styles.sideLabel]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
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
    justifyContent: 'center',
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
    maxWidth: '100%',
    paddingHorizontal: 9,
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
  sideBar: {
    flexDirection: 'column',
    width: SIDE_WIDTH,
  },
  sideCircle: {
    position: 'absolute',
  },
  sideLabel: {
    fontSize: 12,
  },
  sidePlace: {
    position: 'absolute',
    top: '50%',
    width: SIDE_WIDTH,
  },
  sideTab: {
    width: '100%',
  },
  tab: {
    alignItems: 'center',
    gap: 3,
    height: '100%',
    justifyContent: 'center',
  },
});
