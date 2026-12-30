import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useIsFocused, useNavigation } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette } from '@signature/ui/theme';
import { Backdrop, type BackdropName } from './Backdrop';

/** The screens are drawn for this size; a smaller phone shrinks them. */
const DESIGN_WIDTH = 390;
const MIN_HEIGHT = 800;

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
  children: React.ReactNode;
}

/** A full screen, in the units of the design whatever the phone. */
export const Screen = ({ background, center, children }: ScreenProps) => {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Never above 1: a text drawn small then enlarged is blurred
  const scale = Math.min(
    1,
    window.width / DESIGN_WIDTH,
    window.height / MIN_HEIGHT
  );
  const stage = useMemo(
    () => ({
      width: window.width / scale,
      height: window.height / scale,
      top: insets.top / scale + 7,
      bottom: Math.max(insets.bottom / scale, 16) + 8,
    }),
    [insets.bottom, insets.top, scale, window.height, window.width]
  );

  useStatusBar(LIGHT_TEXT_ON.includes(background));

  return (
    <View style={styles.screen}>
      <Backdrop name={background} center={center} {...window} />
      <StageContext.Provider value={stage}>
        <View
          style={{
            height: stage.height,
            transform: [{ scale }],
            transformOrigin: 'top left',
            width: stage.width,
          }}
        >
          {children}
        </View>
      </StageContext.Provider>
    </View>
  );
};

/** The pages of the bar share one screen of the stack, which holds the option. */
const useStatusBar = (isLight: boolean) => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  useEffect(() => {
    if (isFocused) {
      const isTab = navigation.getState()?.type === 'tab';
      (isTab ? navigation.getParent() : navigation)?.setOptions({
        statusBarStyle: isLight ? 'light' : 'dark',
      });
    }
  }, [isFocused, isLight, navigation]);
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
  },
});
