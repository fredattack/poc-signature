import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useNavigation } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette } from '@signature/ui/theme';
import { Backdrop, type BackdropName } from './Backdrop';
import { Unit, useUnit } from './native';

/** The screens are drawn for this size; a smaller phone shrinks them. */
const DESIGN_WIDTH = 390;
const MIN_HEIGHT = 800;
/** On a tablet: when it starts, and how far the design grows. */
const TABLET_SIDE = 600;
const TABLET_WIDTH = 480;
const TABLET_HEIGHT = 844;
const MAX_UNIT = 1.7;
/** The content stays together in the middle of a wide screen. */
const COLUMN = 440;

interface Stage {
  /** Size of the screen, in the units of the design. */
  width: number;
  height: number;
  /** Where the content may start, below the clock and the camera. */
  top: number;
  /** Space to leave below the last button. */
  bottom: number;
}

const StageContext = createContext<Stage>({
  width: DESIGN_WIDTH,
  height: 844,
  top: 54,
  bottom: 42,
});

export const useStage = () => useContext(StageContext);

const LIGHT_TEXT_ON: string[] = ['night', palette.ink, palette.indigo];

interface ScreenProps {
  /** Rays, night, or a plain colour. */
  background: BackdropName | (string & NonNullable<unknown>);
  /** Height of the centre of the rays, from 0 (top) to 1. */
  center?: number;
  /** Use the whole width of a tablet. */
  isWide?: boolean;
  children: React.ReactNode;
}

/** How the design is brought to the size of the window. */
export const useScale = () => {
  const { width, height } = useWindowDimensions();
  const isTablet = Math.min(width, height) >= TABLET_SIDE;
  return {
    width,
    height,
    // Never above 1: a text drawn small then enlarged is blurred
    scale: Math.min(1, width / DESIGN_WIDTH, height / MIN_HEIGHT),
    // The tablets draw everything larger instead
    unit: isTablet
      ? Math.min(
          MAX_UNIT,
          Math.max(1, Math.min(width / TABLET_WIDTH, height / TABLET_HEIGHT))
        )
      : 1,
  };
};

/** Content in the middle of a wide screen; on a phone, the whole width. */
export const Column = ({
  width = COLUMN,
  children,
}: {
  width?: number;
  children: React.ReactNode;
}) => {
  const stage = useStage();
  const narrow = useMemo(
    () => ({ ...stage, width: Math.min(stage.width, width) }),
    [stage, width]
  );
  return (
    <StageContext.Provider value={narrow}>
      <View style={[styles.column, { width: narrow.width * useUnit() }]}>
        {children}
      </View>
    </StageContext.Provider>
  );
};

/** A full screen, in the units of the design whatever the phone. */
export const Screen = ({
  background,
  center,
  isWide = false,
  children,
}: ScreenProps) => {
  const { width, height, scale, unit } = useScale();
  const insets = useSafeAreaInsets();
  const size = scale * unit;
  const stage = useMemo(
    () => ({
      width: width / size,
      height: height / size,
      top: insets.top / size + 7,
      bottom: Math.max(insets.bottom / size, 16) + 8,
    }),
    [height, insets.bottom, insets.top, size, width]
  );

  useStatusBar(LIGHT_TEXT_ON.includes(background));

  return (
    <View style={styles.screen}>
      <Backdrop
        name={background}
        center={center}
        width={width}
        height={height}
      />
      <StageContext.Provider value={stage}>
        <Unit value={unit}>
          <View
            style={{
              height: height / scale,
              transform: [{ scale }],
              transformOrigin: 'top left',
              width: width / scale,
            }}
          >
            {isWide ? children : <Column>{children}</Column>}
          </View>
        </Unit>
      </StageContext.Provider>
    </View>
  );
};

/** The pages of the bar share one screen of the stack: their layout does it. */
const useStatusBar = (isLight: boolean) => {
  const navigation = useNavigation();
  useEffect(() => {
    navigation.setOptions({ statusBarStyle: isLight ? 'light' : 'dark' });
  }, [isLight, navigation]);
};

const styles = StyleSheet.create({
  column: {
    alignSelf: 'center',
    flex: 1,
  },
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
});
