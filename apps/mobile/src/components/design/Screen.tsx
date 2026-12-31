import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useNavigation } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette } from '@signature/ui/theme';
import { Backdrop, type BackdropName } from './Backdrop';
import { ScrollView, Unit, View as UnitView, useUnit } from './native';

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
const SHADOW = 12;
/** Held sideways: the panel of the texts, beside the picture. */
const PANEL_RATIO = 0.42;
const PANEL_MAX = 360;
const PANEL_PADDING = 24;
/** Room for the button above the picture, on its left. */
const CORNER = 44;
const LYING_TABLET = { width: 760, height: 500 };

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
  /** Held sideways: little height, so the texts go beside the picture. */
  isLying: boolean;
  /** Width for the titles: the whole width, or the one of the panel. */
  textWidth: number;
  /** Width left for the picture beside the panel. */
  pictureWidth: number;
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
  pictureWidth: DESIGN_WIDTH,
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
  /** Width taken on the right when held sideways. */
  side?: number;
  children: React.ReactNode;
}

/** How the design is brought to the size of the window. */
export const useScale = () => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isTablet = Math.min(width, height) >= TABLET_SIDE;
  if (isTablet && width > height) {
    return {
      width,
      height,
      isLying: true,
      scale: 1,
      unit: Math.min(
        MAX_UNIT,
        Math.max(
          1,
          Math.min(width / LYING_TABLET.width, height / LYING_TABLET.height)
        )
      ),
    };
  }
  if (width > height) {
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

/** Content in the middle of a wide screen; held sideways, it uses it all. */
export const Column = ({ children }: { children: React.ReactNode }) => {
  const stage = useStage();
  const unit = useUnit();
  const narrow = useMemo(() => {
    const width = stage.isLying ? stage.width : Math.min(stage.width, COLUMN);
    return stage.isLying
      ? stage
      : { ...stage, width, textWidth: width, pictureWidth: width };
  }, [stage]);
  return (
    <StageContext.Provider value={narrow}>
      <View style={[styles.column, { width: narrow.width * unit }]}>
        {children}
      </View>
    </StageContext.Provider>
  );
};

/**
 * Held sideways: the picture on the left, as large as the height allows, and on
 * the right, under the thumb, the panel of the texts and the buttons.
 */
export const SideBySide = ({
  corner,
  picture,
  sheet,
  panelWidth,
  followsKeyboard = false,
  children,
}: {
  /** The button to leave, above the picture. */
  corner?: React.ReactNode;
  picture: React.ReactNode;
  /** Colour of the panel, when it is a sheet up to the edge of the screen. */
  sheet?: string;
  panelWidth?: number;
  /** Bring the field being typed in above the keyboard, on iOS. */
  followsKeyboard?: boolean;
  children: React.ReactNode;
}) => {
  const { top, bottom, left, right, textWidth } = useStage();
  return (
    <View style={styles.halves}>
      <UnitView
        style={[
          styles.picture,
          {
            paddingBottom: bottom,
            paddingLeft: left + (corner ? CORNER : 0),
            paddingTop: top,
          },
        ]}
      >
        {picture}
        {corner && (
          <UnitView style={[styles.corner, { left, top }]}>{corner}</UnitView>
        )}
      </UnitView>
      <UnitView
        style={[
          styles.panel,
          sheet !== undefined && [styles.sheet, { backgroundColor: sheet }],
          {
            paddingRight: right,
            width: (panelWidth ?? textWidth) + PANEL_PADDING + right,
          },
        ]}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.texts,
            { paddingBottom: bottom, paddingTop: top },
          ]}
          automaticallyAdjustKeyboardInsets={followsKeyboard}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          alwaysBounceVertical={false}
        >
          {children}
        </ScrollView>
      </UnitView>
    </View>
  );
};

/** Room for a picture beside a panel of this width, the corner kept free. */
export const usePictureWidth = (panelWidth: number) => {
  const { width, left, right } = useStage();
  return width - left - right - panelWidth - PANEL_PADDING * 2 - CORNER;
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
    const left = isLying ? Math.max(insets.left / size, 16) : 0;
    const right = isLying ? Math.max(insets.right / size, 20) + side : 0;
    const free = width / size - left - right;
    const textWidth = isLying
      ? Math.min(PANEL_MAX, Math.round(free * PANEL_RATIO))
      : free;
    return {
      width: width / size,
      height: height / size,
      top,
      bottom,
      left,
      right,
      isLying,
      textWidth,
      pictureWidth: isLying
        ? free - textWidth - PANEL_PADDING * 2 - CORNER
        : free,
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
  corner: {
    position: 'absolute',
  },
  halves: {
    flex: 1,
    flexDirection: 'row',
  },
  panel: {
    paddingLeft: PANEL_PADDING,
  },
  picture: {
    alignItems: 'center',
    flex: 1,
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
  sheet: {
    borderBottomLeftRadius: 36,
    borderTopLeftRadius: 36,
    boxShadow: '-8px 0 24px rgba(30, 34, 15, 0.16)',
  },
  texts: {
    flexGrow: 1,
    gap: 12,
    justifyContent: 'center',
    paddingHorizontal: SHADOW,
  },
});
