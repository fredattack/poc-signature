// First screen of a first visit: what the app does, in one picture

import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, TextLink } from '@/components/design/Buttons';
import { DemoSelfie } from '@/components/design/DemoSelfie';
import { OutlinedText } from '@/components/design/OutlinedText';
import { Polaroid, Sticker } from '@/components/design/Pieces';
import { Screen, useStage } from '@/components/design/Screen';
import { APP_NAME } from '@/constants/app';
import { brandFont } from '@/theme';
import { t } from '@/i18n';
import { useStart } from '@/lib/navigation';
import { isCloudAvailable } from '@/services/cloud/api';

const PICTURE = 194;
const SIGNATURE_WIDTH = 200;

export default function WelcomeScreen() {
  return (
    <Screen background="sage">
      <Welcome />
    </Screen>
  );
}

const Welcome = () => {
  const router = useRouter();
  const { width, top, bottom } = useStage();
  const start = useStart();

  return (
    <View
      style={[styles.page, { paddingBottom: bottom - 12, paddingTop: top }]}
    >
      <Text style={styles.name}>{APP_NAME}</Text>
      <SignedPicture />
      <View style={styles.bottom}>
        <OutlinedText
          width={width - 16}
          size={45}
          style={styles.title}
          lines={[
            t('welcome.line1'),
            { text: t('welcome.line2'), color: palette.jaune },
            t('welcome.line3'),
          ]}
        />
        <PillButton
          title={t('welcome.start')}
          onPress={() => router.push('/training')}
        />
        <PillButton
          title={t('welcome.star')}
          onPress={() => start('star')}
          variant="white"
          icon="camera"
        />
        {isCloudAvailable && (
          <TextLink
            title={t('welcome.login')}
            onPress={() =>
              router.push({
                pathname: '/account',
                params: { mode: 'login', next: 'home' },
              })
            }
          />
        )}
      </View>
    </View>
  );
};

/** The picture lands, then the signature writes itself. */
const SignedPicture = () => {
  const scale = useSharedValue(0.8);
  const written = useSharedValue(0);

  useEffect(() => {
    scale.value = withSequence(
      withTiming(1.05, { duration: 260 }),
      withTiming(1, { duration: 140 })
    );
    written.value = withDelay(
      500,
      withTiming(SIGNATURE_WIDTH, {
        duration: 1500,
        easing: Easing.inOut(Easing.quad),
      })
    );
  }, [scale, written]);

  const land = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const write = useAnimatedStyle(() => ({ width: written.value }));

  return (
    <Animated.View style={[styles.picture, land]}>
      <Polaroid imageWidth={PICTURE}>
        <DemoSelfie width={PICTURE} height={(PICTURE * 4) / 3} />
        <Animated.View style={[styles.signature, write]}>
          <OutlinedText
            lines={[{ text: 'Léo Vasco', color: palette.encreSignature }]}
            width={SIGNATURE_WIDTH}
            size={44}
            outline={7}
            outlineColor={palette.blanc}
            fontFamily={fonts.handwriting}
            lineHeight={1.3}
            align="left"
            tilt={0}
            isHeader={false}
          />
        </Animated.View>
      </Polaroid>
      <Sticker
        style={styles.sticker}
        background={palette.rose}
        color={palette.blanc}
        tilt={6}
      >
        {t('welcome.sticker')}
      </Sticker>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  bottom: {
    gap: 12,
    marginTop: 'auto',
    paddingHorizontal: 24,
  },
  name: {
    color: palette.ink,
    fontFamily: brandFont,
    fontSize: 20,
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  page: {
    flex: 1,
  },
  picture: {
    alignSelf: 'center',
    marginTop: 24,
  },
  signature: {
    bottom: 6,
    left: 4,
    overflow: 'hidden',
    position: 'absolute',
    transform: [{ rotate: '-8deg' }],
  },
  sticker: {
    position: 'absolute',
    right: -76,
    top: 14,
  },
  title: {
    alignSelf: 'center',
    marginBottom: 2,
  },
});
