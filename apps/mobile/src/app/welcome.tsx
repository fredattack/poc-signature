// First screen of a first visit: what the app does, in one picture

import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { enlarge, useUnit, View } from '@/components/design/native';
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
import { Logo } from '@/components/design/Logo';
import { OutlinedText } from '@/components/design/OutlinedText';
import { Polaroid, polaroidRoom, Sticker } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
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
  const { width, top, bottom, isLying, textWidth, room } = useStage();
  const start = useStart();

  const title = (titleWidth: number, size: number) => (
    <OutlinedText
      width={titleWidth}
      size={size}
      align={isLying ? 'left' : 'center'}
      style={!isLying && styles.title}
      lines={[
        t('welcome.line1'),
        { text: t('welcome.line2'), color: palette.jaune },
        t('welcome.line3'),
      ]}
    />
  );
  const buttons = (
    <>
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
    </>
  );
  if (isLying) {
    return (
      <SideBySide
        picture={
          <SignedPicture width={Math.min(260, (polaroidRoom(room) * 3) / 4)} />
        }
      >
        <View style={styles.logoLying}>
          <Logo height={38} outlined />
        </View>
        {title(textWidth, 38)}
        {buttons}
      </SideBySide>
    );
  }

  return (
    <View
      style={[styles.page, { paddingBottom: bottom - 12, paddingTop: top }]}
    >
      <View style={styles.logo}>
        <Logo height={48} outlined />
      </View>
      <SignedPicture width={PICTURE} />
      <View style={styles.bottom}>
        {title(width - 16, 45)}
        {buttons}
      </View>
    </View>
  );
};

/** The picture lands, then the signature writes itself. */
const SignedPicture = ({ width }: { width: number }) => {
  const unit = useUnit();
  const { isLying } = useStage();
  const scale = useSharedValue(0.8);
  const written = useSharedValue(0);

  useEffect(() => {
    scale.value = withSequence(
      withTiming(1.05, { duration: 260 }),
      withTiming(1, { duration: 140 })
    );
    written.value = withDelay(
      500,
      withTiming(SIGNATURE_WIDTH * unit, {
        duration: 1500,
        easing: Easing.inOut(Easing.quad),
      })
    );
  }, [scale, unit, written]);

  const land = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const write = useAnimatedStyle(() => ({ width: written.value }));

  return (
    <Animated.View style={[enlarge(!isLying && styles.picture, unit), land]}>
      <Polaroid imageWidth={width}>
        <DemoSelfie width={width} height={(width * 4) / 3} />
        <Animated.View style={[enlarge(styles.signature, unit), write]}>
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
  logo: {
    alignItems: 'center',
    // The drawing has air around the letters
    marginBottom: -12,
    marginTop: -10,
  },
  logoLying: {
    alignItems: 'flex-start',
    marginLeft: -4,
    marginVertical: -8,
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
