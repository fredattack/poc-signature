import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { enlarge, Text, useUnit } from './native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { fonts, palette } from '@signature/ui/theme';
import { useStage } from './Screen';

const DURATION = 3000;
const LYING_WIDTH = 440;

/** A short message at the top, gone by itself. Render `notice` in the screen. */
export const useNotice = () => {
  const [message, setMessage] = useState<{ text: string } | null>(null);
  const show = useCallback((text: string) => setMessage({ text }), []);

  useEffect(() => {
    if (!message) {
      return undefined;
    }
    const timer = setTimeout(() => setMessage(null), DURATION);
    return () => clearTimeout(timer);
  }, [message]);

  return {
    show,
    notice: message && <Notice text={message.text} />,
  };
};

const Notice = ({ text }: { text: string }) => {
  const { top, width, isLying } = useStage();
  const side = isLying ? (width - LYING_WIDTH) / 2 : 24;
  const unit = useUnit();
  return (
    <Animated.View
      entering={FadeInUp}
      exiting={FadeOutUp}
      style={enlarge([styles.notice, { left: side, right: side, top }], unit)}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      pointerEvents="none"
    >
      <Text style={styles.text}>{text}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  notice: {
    backgroundColor: palette.ink,
    borderColor: palette.blanc,
    borderRadius: 14,
    borderWidth: 2,
    paddingHorizontal: 16,
    paddingVertical: 14,
    position: 'absolute',
    zIndex: 10,
  },
  text: {
    color: palette.blanc,
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 21,
    textAlign: 'center',
  },
});
