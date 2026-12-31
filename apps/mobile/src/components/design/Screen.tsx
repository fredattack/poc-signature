import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useNavigation } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette } from '@signature/ui/theme';
import { Backdrop, type BackdropName } from './Backdrop';
import { ScrollView, Unit, useUnit } from './native';

/** The screens are drawn for this size; a smaller phone shrinks them. */
const DESIGN_WIDTH = 390;
const MIN_HEIGHT = 800;
/** On a tablet: when it starts, and how far the design grows. */
const TABLET_SIDE = 600;
const TABLET_WIDTH = 480;
const TABLET_HEIGHT = 844;
const MAX_UNIT = 1.7;
/** On a phone held sideways: the least room the screens are drawn for. */
const LYING_WIDTH = 640;
const LYING_ROOM = 340;
const LYING_MARGIN = 12;
/** The content stays together in the middle of a wide screen. */
export const COLUMN = 440;
const LYING_COLUMN = 760;
const HALVES_GAP = 20;
const SHADOW = 12;

interface Stage {
  /** Size of the screen, in the units of the design. */
  width: number;
  height: number;
  /** Where the content may start, below the clock and the camera. */
  top: number;
  /** Space to leave below the last button. */
  bottom: number;
  /** Taken on the sides by the camera of the phone, when it is sideways. */
  left: number;
  right: number;
  /** A phone held sideways: little height, so two halves side by side. */
  isLying: boolean;
  /** Width for the titles: the whole width, or one half. */
  textWidth: number;
  /** Height between `top` and `bottom`. */
  room: number;
}

const StageContext = createContext<Stage>({
  width: DESIGN_WIDTH,
  height: 844,
  top: 54,
  bottom: 42,
  left: 0,
  right: 0,
  isLying: false,
  textWidth: DESIGN_WIDTH,
  room: 748,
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
  /** Width taken on the right, on a phone held sideways. */
  side?: number;
  children: React.ReactNode;
}

/** How the design is brought to the size of the window. */
export const useScale = () => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isTablet = Math.min(width, height) >= TABLET_SIDE;
  if (!isTablet && width > height) {
    const room =
      height -
      Math.max(insets.top, LYING_MARGIN) -
      Math.max(insets.bottom, LYING_MARGIN);
    return {
      width,
      height,
      scale: Math.min(
        1,
        (width - insets.left - insets.right) / LYING_WIDTH,
        room / LYING_ROOM
      ),
      unit: 1,
      isLying: true,
    };
  }
  return {
    width,
    height,
    isLying: false,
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
  width: maxWidth,
  children,
}: {
  width?: number;
  children: React.ReactNode;
}) => {
  const stage = useStage();
  const narrow = useMemo(() => {
    const free = stage.width - stage.left - stage.right;
    const width = Math.min(
      free,
      maxWidth ?? (stage.isLying ? LYING_COLUMN : COLUMN)
    );
    return {
      ...stage,
      width,
      left: 0,
      right: 0,
      textWidth: stage.isLying ? (width - HALVES_GAP) / 2 : width,
    };
  }, [maxWidth, stage]);
  return (
    <StageContext.Provider value={narrow}>
      <View
        style={[
          styles.column,
          { width: narrow.width * useUnit() },
          // The camera of the phone takes one side only
          stage.isLying && {
            left: (stage.left - stage.right) / 2,
          },
        ]}
      >
        {children}
      </View>
    </StageContext.Provider>
  );
};

/**
 * Two halves for a phone held sideways: the texts and the buttons, which
 * scroll if they must, and the picture.
 */
export const SideBySide = ({
  bar,
  picture,
  isPictureFirst = false,
  top: ownTop,
  children,
}: {
  /** Stays above the texts. */
  bar?: React.ReactNode;
  picture: React.ReactNode;
  isPictureFirst?: boolean;
  /** When something is above the halves already. */
  top?: number;
  children: React.ReactNode;
}) => {
  const { top: stageTop, bottom } = useStage();
  const top = ownTop ?? stageTop;
  return (
    <View style={[styles.halves, isPictureFirst && styles.halvesPictureFirst]}>
      <View style={styles.half}>
        {bar}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.texts,
            { paddingBottom: bottom, paddingTop: bar ? 8 : top },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          alwaysBounceVertical={false}
        >
          {children}
        </ScrollView>
      </View>
      <View
        style={[
          styles.half,
          styles.picture,
          { paddingBottom: bottom, paddingTop: top },
        ]}
      >
        {picture}
      </View>
    </View>
  );
};

/** A full screen, in the units of the design whatever the phone. */
export const Screen = ({
  background,
  center,
  isWide = false,
  side = 0,
  children,
}: ScreenProps) => {
  const { width, height, scale, unit, isLying } = useScale();
  const insets = useSafeAreaInsets();
  const size = scale * unit;
  const stage = useMemo(() => {
    const top = isLying
      ? Math.max(insets.top, LYING_MARGIN) / size
      : insets.top / size + 7;
    const bottom = isLying
      ? Math.max(insets.bottom, LYING_MARGIN) / size
      : Math.max(insets.bottom / size, 16) + 8;
    return {
      width: width / size,
      height: height / size,
      top,
      bottom,
      left: isLying ? insets.left / size : 0,
      right: isLying ? (insets.right + side) / size : 0,
      isLying,
      textWidth: width / size,
      room: height / size - top - bottom,
    };
  }, [height, insets, isLying, side, size, width]);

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
  half: {
    flex: 1,
  },
  halves: {
    flex: 1,
    flexDirection: 'row',
    gap: HALVES_GAP,
  },
  halvesPictureFirst: {
    flexDirection: 'row-reverse',
  },
  picture: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
  /** Room on the sides for the shadows of the buttons. */
  scroll: {
    marginHorizontal: -SHADOW,
  },
  texts: {
    flexGrow: 1,
    gap: 12,
    justifyContent: 'center',
    paddingHorizontal: SHADOW,
  },
});
