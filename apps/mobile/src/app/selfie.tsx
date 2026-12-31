// The selfie: 1, 2, 3, click, then on to the signature.
// In the training, the mascot poses and nothing starts before the button.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Linking,
  StyleSheet,
  useWindowDimensions,
  type ViewInstance,
} from 'react-native';
import { Image, Text, View } from '@/components/design/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { type CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { captureRef } from 'react-native-view-shot';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, RoundButton } from '@/components/design/Buttons';
import { Mascot } from '@/components/design/Mascot';
import { OutlinedText } from '@/components/design/OutlinedText';
import {
  Polaroid,
  Sticker,
  TopBar,
  TrialBadge,
} from '@/components/design/Pieces';
import { Screen, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { useHaptics } from '@/hooks/useHaptics';
import { t } from '@/i18n';

const NUMBERS = [1, 2, 3];
const STEP = 900;
const FLASH = 900;
/** Size of the mascot next to the person, for the width of the photo. */
const MASCOT_RATIO = 0.56;

interface Photo {
  uri: string;
  width: number;
  height: number;
}

type Phase = 'framing' | 'counting' | 'shot' | 'failed';

/** Numbers already said, outside of the counting itself. */
const SAID: Partial<Record<Phase, number>> = { framing: 0, shot: 3, failed: 0 };

export default function SelfieScreen() {
  const [permission, requestPermission] = useCameraPermissions();

  // Ask at once: the person has just tapped "Selfie"
  useEffect(() => {
    if (permission?.status === 'undetermined') {
      void requestPermission();
    }
  }, [permission?.status, requestPermission]);

  if (!permission || permission.status === 'undetermined') {
    return <Screen background={palette.ink}>{null}</Screen>;
  }
  return permission.granted ? (
    <Screen background={palette.ink}>
      <Camera />
    </Screen>
  ) : (
    <Screen background={palette.beige}>
      <Denied />
    </Screen>
  );
}

const useNavigation = () => {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const isTrial = mode === 'trial';
  const sign = useCallback(
    (photo?: Photo) =>
      router.replace({
        pathname: '/signature-canvas',
        params: {
          ...(isTrial && { mode: 'trial' }),
          ...(photo && {
            photoUri: photo.uri,
            photoWidth: photo.width,
            photoHeight: photo.height,
          }),
        },
      }),
    [isTrial, router]
  );
  const close = () =>
    router.canGoBack() ? router.back() : router.replace('/');
  return { isTrial, sign, close };
};

const Camera = () => {
  const haptics = useHaptics();
  const { width } = useStage();
  const window = useWindowDimensions();
  // A tablet held sideways takes a photo that is wider than high
  const isSideways = window.width > window.height;
  const { isTrial, sign, close } = useNavigation();
  const camera = useRef<CameraView>(null);
  const frozen = useRef<ViewInstance | null>(null);
  const [facing, setFacing] = useState<CameraType>('front');
  const [isReady, setIsReady] = useState(false);
  const [phase, setPhase] = useState<Phase>(isTrial ? 'framing' : 'counting');
  const [count, setCount] = useState(1);
  const [photo, setPhoto] = useState<Photo | null>(null);

  // iOS may ask to save the new password on top of the camera: wait behind it
  const [isInFront, setIsInFront] = useState(
    AppState.currentState === 'active'
  );
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      setIsInFront(state === 'active');
      setCount(1);
    });
    return () => listener.remove();
  }, []);

  const start = () => {
    setPhoto(null);
    setCount(1);
    setPhase('counting');
  };

  useEffect(() => {
    if (!isReady || !isInFront || phase !== 'counting') {
      return undefined;
    }
    haptics.triggerLight();
    const timer = setTimeout(
      () => (count < NUMBERS.length ? setCount(count + 1) : setPhase('shot')),
      STEP
    );
    return () => clearTimeout(timer);
  }, [count, haptics, isInFront, isReady, phase]);

  useEffect(() => {
    if (phase !== 'shot') {
      return undefined;
    }
    let isCurrent = true;
    camera.current
      ?.takePictureAsync({ quality: 0.92 })
      .then((taken) => {
        if (isCurrent) {
          haptics.triggerSuccess();
          setPhoto(taken);
        }
      })
      .catch((error: unknown) => {
        console.error('Take picture error:', error);
        if (isCurrent) {
          setPhase('failed');
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [haptics, phase]);

  /** The photo is on screen: leave it a moment, with the mascot if needed. */
  const [isShown, setIsShown] = useState(false);
  useEffect(() => {
    if (!photo || !isShown) {
      return undefined;
    }
    const timer = setTimeout(() => {
      if (!isTrial) {
        sign(photo);
        return;
      }
      captureRef(frozen, { format: 'jpg', quality: 0.92 }).then(
        (uri) =>
          sign({
            uri,
            width: isSideways ? 4 : 3,
            height: isSideways ? 3 : 4,
          }),
        (error: unknown) => {
          console.error('Trial photo error:', error);
          sign(photo);
        }
      );
    }, FLASH);
    return () => clearTimeout(timer);
  }, [isShown, isSideways, isTrial, photo, sign]);

  const mascot = isTrial && (
    <View style={styles.mascot} pointerEvents="none">
      <Mascot size={width * MASCOT_RATIO * (isSideways ? 0.75 : 1)} />
    </View>
  );

  return (
    <View style={styles.page}>
      <TopBar>
        <View style={styles.row}>
          <RoundButton
            icon="x"
            label={t('common.close')}
            color={palette.blanc}
            onPress={close}
          />
          {isTrial && <TrialBadge title={t('training.badge')} />}
        </View>
        <RoundButton
          icon="camera-rotate"
          label={t('selfie.flip')}
          color={palette.blanc}
          disabled={phase === 'shot'}
          onPress={() => {
            setFacing(facing === 'front' ? 'back' : 'front');
            setCount(1);
          }}
        />
      </TopBar>

      <View style={[styles.preview, isSideways && styles.sideways]}>
        <CameraView
          ref={camera}
          style={StyleSheet.absoluteFill}
          facing={facing}
          mode="picture"
          // In the training, the person must stay beside the mascot
          mirror={isTrial && facing === 'front'}
          onCameraReady={() => setIsReady(true)}
          onMountError={() => setPhase('failed')}
        />
        {!photo && mascot}
        {photo && (
          <View
            ref={frozen}
            collapsable={false}
            style={StyleSheet.absoluteFill}
          >
            <Image
              source={{ uri: photo.uri }}
              style={StyleSheet.absoluteFill}
              onLoad={() => setIsShown(true)}
              onError={() => setPhase('failed')}
            />
            {mascot}
          </View>
        )}
        {phase === 'counting' && isReady && (
          <View style={styles.veil} pointerEvents="none">
            <Animated.View
              key={count}
              entering={ZoomIn.duration(200)}
              accessibilityLiveRegion="assertive"
            >
              <OutlinedText
                lines={[String(count)]}
                width={300}
                size={260}
                outline={18}
                tilt={0}
                isHeader={false}
              />
            </Animated.View>
          </View>
        )}
        {phase === 'shot' && (
          <View style={styles.flash} pointerEvents="none">
            <Animated.View entering={ZoomIn.duration(160)}>
              <Sticker
                size={48}
                tilt={-6}
                background={palette.rose}
                color={palette.blanc}
              >
                {t('selfie.click')}
              </Sticker>
            </Animated.View>
          </View>
        )}
      </View>

      <Steps count={SAID[phase] ?? count} />
      <Controls
        phase={phase}
        isTrial={isTrial}
        onStart={start}
        onWait={() => setPhase('framing')}
      />
    </View>
  );
};

/** 1, 2, 3: the numbers already said are pink. */
const Steps = ({ count }: { count: number }) => (
  <View
    style={styles.steps}
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
  >
    {NUMBERS.map((number) => (
      <View
        key={number}
        style={[styles.step, number <= count && styles.stepReached]}
      >
        <Text style={styles.stepText}>{number}</Text>
      </View>
    ))}
  </View>
);

const Controls = ({
  phase,
  isTrial,
  onStart,
  onWait,
}: {
  phase: Phase;
  isTrial: boolean;
  onStart: () => void;
  onWait: () => void;
}) => {
  const { bottom } = useStage();
  return (
    <View style={[styles.controls, { paddingBottom: bottom }]}>
      {(phase === 'framing' || phase === 'failed') && (
        <>
          <Text style={[text.body, styles.hint]}>
            {t(phase === 'failed' ? 'selfie.failed' : 'selfie.hint')}
          </Text>
          <PillButton
            title={t(phase === 'failed' ? 'selfie.retry' : 'selfie.launch')}
            onPress={onStart}
          />
        </>
      )}
      {phase === 'counting' && (
        <>
          <Text style={styles.smile}>{t('selfie.smile')}</Text>
          {!isTrial && (
            <PillButton
              title={t('selfie.wait')}
              onPress={onWait}
              variant="white"
              style={styles.wait}
            />
          )}
        </>
      )}
    </View>
  );
};

/** No camera: the star can still sign. */
const Denied = () => {
  const { height } = useWindowDimensions();
  const isShort = height < 740;
  const { top, bottom } = useStage();
  const { sign, close } = useNavigation();
  return (
    <View style={[styles.page, { paddingBottom: bottom }]}>
      <TopBar>
        <RoundButton icon="x" label={t('common.close')} onPress={close} />
      </TopBar>
      <View style={[styles.denied, { marginTop: -top / 4 }]}>
        <View>
          <Polaroid imageWidth={isShort ? 160 : 210}>
            <OutlinedText
              lines={[{ text: 'Léo Vasco', color: palette.encreSignature }]}
              width={isShort ? 160 : 210}
              size={isShort ? 36 : 48}
              outline={0}
              fontFamily={fonts.handwriting}
              lineHeight={1.3}
              tilt={-8}
              isHeader={false}
            />
          </Polaroid>
          <View style={[styles.deniedMascot, isShort && styles.deniedShort]}>
            <Mascot size={isShort ? 120 : 156} />
          </View>
        </View>
        <Text
          style={[text.title, styles.centered, styles.deniedTitle]}
          accessibilityRole="header"
        >
          {t('selfie.deniedTitle')}
        </Text>
        <Text style={[text.body, styles.centered, { color: palette.ink }]}>
          {t('selfie.deniedText')}
        </Text>
      </View>
      <View style={styles.deniedButtons}>
        <PillButton title={t('home.withoutPhoto')} onPress={() => sign()} />
        <PillButton
          title={t('common.openSettings')}
          onPress={() => void Linking.openSettings()}
          variant="white"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  centered: {
    textAlign: 'center',
  },
  controls: {
    alignItems: 'stretch',
    gap: 12,
    height: 170,
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
  },
  denied: {
    alignItems: 'center',
    flex: 1,
    gap: 14,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  deniedButtons: {
    gap: 12,
    paddingHorizontal: 24,
  },
  deniedMascot: {
    bottom: -14,
    position: 'absolute',
    right: -70,
  },
  deniedShort: {
    bottom: 0,
  },
  /** Two short lines: the feet of the star stand beside the first one. */
  deniedTitle: {
    maxWidth: 270,
  },
  flash: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    justifyContent: 'center',
  },
  hint: {
    color: palette.blanc,
    textAlign: 'center',
  },
  mascot: {
    bottom: '4%',
    position: 'absolute',
    right: '-6%',
  },
  page: {
    flex: 1,
  },
  // Same shape as the photo, so that nothing seen here is cut afterwards
  preview: {
    alignItems: 'center',
    aspectRatio: 3 / 4,
    justifyContent: 'center',
    marginTop: 10,
    overflow: 'hidden',
    width: '100%',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  sideways: {
    aspectRatio: 4 / 3,
  },
  smile: {
    color: palette.blanc,
    fontFamily: fonts.displayBlack,
    fontSize: 36,
    letterSpacing: -1.5,
    textAlign: 'center',
  },
  step: {
    alignItems: 'center',
    borderColor: palette.blanc,
    borderRadius: 999,
    borderWidth: 3,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  stepReached: {
    backgroundColor: palette.rose,
  },
  stepText: {
    color: palette.blanc,
    fontFamily: fonts.displayBlack,
    fontSize: 20,
  },
  steps: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: 14,
    justifyContent: 'center',
  },
  veil: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    backgroundColor: 'rgba(44, 44, 44, 0.25)',
    justifyContent: 'center',
  },
  wait: {
    alignSelf: 'center',
    backgroundColor: 'transparent',
  },
});
