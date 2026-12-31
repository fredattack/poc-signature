// The selfie: 3, 2, 1, then the photo, then on to the signature.
// The camera fills the screen. When the photo is taken, only a frame closes in
// from the edges: nothing may hide the picture at that moment.
// In the training, the mascot poses and nothing starts before the button.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Linking,
  StyleSheet,
  useWindowDimensions,
  type ViewInstance,
} from 'react-native';
import {
  enlarge,
  Image,
  Text,
  useUnit,
  View,
} from '@/components/design/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { type CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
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
import { Column, Screen, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { useHaptics } from '@/hooks/useHaptics';
import { t } from '@/i18n';

const COUNT_FROM = 3;
const STEP = 900;
/** How long the photo stays on screen once taken. */
const HOLD = 1200;
/** Size of the mascot next to the person, for the width of the screen. */
const MASCOT_RATIO = 0.56;
/** The mascot steps over the edge of the screen a little. */
const MASCOT_OUT = 0.06;
/** The wide lower side of the frame. */
const FRAME_FOOT = 72;

interface Photo {
  uri: string;
  width: number;
  height: number;
}

type Phase = 'framing' | 'counting' | 'shot' | 'failed';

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
    <Screen background={palette.ink} isWide>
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
  const { width, height, bottom } = useStage();
  const window = useWindowDimensions();
  // A tablet held sideways takes a photo that is wider than high
  const isSideways = window.width > window.height;
  const { isTrial, sign, close } = useNavigation();
  const camera = useRef<CameraView>(null);
  const frozen = useRef<ViewInstance | null>(null);
  const [facing, setFacing] = useState<CameraType>('front');
  const [isReady, setIsReady] = useState(false);
  const [phase, setPhase] = useState<Phase>(isTrial ? 'framing' : 'counting');
  const [count, setCount] = useState(COUNT_FROM);
  const [photo, setPhoto] = useState<Photo | null>(null);

  // iOS may ask to save the new password on top of the camera: wait behind it
  const [isInFront, setIsInFront] = useState(
    AppState.currentState === 'active'
  );
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      setIsInFront(state === 'active');
      setCount(COUNT_FROM);
    });
    return () => listener.remove();
  }, []);

  const start = () => {
    setPhoto(null);
    setCount(COUNT_FROM);
    setPhase('counting');
  };

  useEffect(() => {
    if (!isReady || !isInFront || phase !== 'counting') {
      return undefined;
    }
    haptics.triggerLight();
    const timer = setTimeout(
      () => (count > 1 ? setCount(count - 1) : setPhase('shot')),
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
    }, HOLD);
    return () => clearTimeout(timer);
  }, [isShown, isSideways, isTrial, photo, sign]);

  // The photo has the shape of the sensor. It covers the screen, as the live
  // view does, so what is seen does not move when the photo replaces it.
  const ratio = isSideways ? 4 / 3 : 3 / 4;
  const boxWidth = Math.max(width, height * ratio);
  const boxHeight = boxWidth / ratio;
  const hidden = {
    x: (boxWidth - width) / 2,
    y: (boxHeight - height) / 2,
  };
  const box = {
    height: boxHeight,
    left: -hidden.x,
    top: -hidden.y,
    width: boxWidth,
  };
  const mascotSize = Math.min(width, height) * MASCOT_RATIO;

  return (
    <View style={styles.page}>
      <CameraView
        ref={camera}
        style={StyleSheet.absoluteFill}
        facing={facing}
        mode="picture"
        // In the training, the person must stay beside the mascot
        mirror={isTrial && facing === 'front'}
        // The blink of the view would hide the picture as it is taken
        animateShutter={false}
        onCameraReady={() => setIsReady(true)}
        onMountError={() => setPhase('failed')}
      />
      <View
        ref={frozen}
        collapsable={false}
        style={[styles.box, box]}
        pointerEvents="none"
      >
        {photo && (
          <Image
            source={{ uri: photo.uri }}
            style={[
              StyleSheet.absoluteFill,
              // The live view of the front camera is a mirror, the photo is not
              !isTrial && facing === 'front' && styles.mirrored,
            ]}
            onLoad={() => setIsShown(true)}
            onError={() => setPhase('failed')}
          />
        )}
        {isTrial && (
          <View
            style={[
              styles.mascot,
              {
                bottom: hidden.y + bottom + FRAME_FOOT,
                right: hidden.x - mascotSize * MASCOT_OUT,
              },
            ]}
          >
            <Mascot size={mascotSize} />
          </View>
        )}
      </View>

      {phase === 'shot' ? (
        <Frame />
      ) : (
        <Column>
          <TopBar>
            <View style={styles.row}>
              <RoundButton
                icon="x"
                label={t('common.close')}
                color={palette.blanc}
                background={SHADE}
                onPress={close}
              />
              {isTrial && <TrialBadge title={t('training.badge')} />}
            </View>
            <RoundButton
              icon="camera-rotate"
              label={t('selfie.flip')}
              color={palette.blanc}
              background={SHADE}
              onPress={() => {
                setFacing(facing === 'front' ? 'back' : 'front');
                setCount(COUNT_FROM);
              }}
            />
          </TopBar>
          <Controls
            phase={phase}
            count={isReady ? count : null}
            isTrial={isTrial}
            onStart={start}
            onWait={() => setPhase('framing')}
          />
        </Column>
      )}
    </View>
  );
};

/** The frame of an instant photo, that closes in from outside the screen. */
const Frame = () => {
  const { bottom } = useStage();
  const unit = useUnit();
  const isStill = useReducedMotion();
  const scale = useSharedValue(isStill ? 1 : 1.35);
  useEffect(() => {
    scale.value = withTiming(1, {
      duration: 260,
      easing: Easing.out(Easing.back(1.4)),
    });
  }, [scale]);
  const closeIn = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  return (
    <Animated.View
      style={[
        enlarge(
          [styles.frame, { borderBottomWidth: bottom + FRAME_FOOT }],
          unit
        ),
        closeIn,
      ]}
      pointerEvents="none"
    >
      <View style={[styles.click, { bottom: 12 - bottom - FRAME_FOOT }]}>
        <Sticker
          size={30}
          tilt={-4}
          background={palette.rose}
          color={palette.blanc}
        >
          {t('selfie.click')}
        </Sticker>
      </View>
    </Animated.View>
  );
};

const Controls = ({
  phase,
  count,
  isTrial,
  onStart,
  onWait,
}: {
  phase: Phase;
  /** Null as long as the camera is not ready. */
  count: number | null;
  isTrial: boolean;
  onStart: () => void;
  onWait: () => void;
}) => {
  const { bottom } = useStage();
  if (phase !== 'counting') {
    return (
      <View style={[styles.controls, { paddingBottom: bottom }]}>
        <Text style={[text.body, styles.hint]}>
          {t(phase === 'failed' ? 'selfie.failed' : 'selfie.hint')}
        </Text>
        <PillButton
          title={t(phase === 'failed' ? 'selfie.retry' : 'selfie.launch')}
          onPress={onStart}
        />
      </View>
    );
  }
  return (
    // Under the faces, and on the side when the mascot poses
    <View
      style={[
        styles.controls,
        isTrial ? styles.countLeft : styles.countCentered,
        { paddingBottom: bottom },
      ]}
    >
      {count !== null && (
        <Animated.View
          key={count}
          entering={ZoomIn.duration(200)}
          accessible
          accessibilityLabel={String(count)}
          accessibilityLiveRegion="assertive"
        >
          <OutlinedText
            lines={[String(count)]}
            width={150}
            size={170}
            outline={14}
            lineHeight={1}
            tilt={0}
            isHeader={false}
          />
        </Animated.View>
      )}
      <OutlinedText
        lines={[t('selfie.smile')]}
        width={isTrial ? 150 : 240}
        size={36}
        tilt={0}
        isHeader={false}
      />
      {!isTrial && (
        <PillButton title={t('selfie.wait')} onPress={onWait} variant="small" />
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

/** Behind the white icons and texts, on any picture. */
const SHADE = 'rgba(44, 44, 44, 0.45)';

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
  },
  centered: {
    textAlign: 'center',
  },
  click: {
    alignSelf: 'center',
    position: 'absolute',
  },
  controls: {
    flex: 1,
    gap: 12,
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
  },
  countCentered: {
    alignItems: 'center',
  },
  countLeft: {
    alignItems: 'flex-start',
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
  frame: {
    ...StyleSheet.absoluteFill,
    borderColor: palette.blanc,
    borderWidth: 16,
  },
  hint: {
    alignSelf: 'center',
    backgroundColor: SHADE,
    borderRadius: 16,
    color: palette.blanc,
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingVertical: 8,
    textAlign: 'center',
  },
  mascot: {
    position: 'absolute',
  },
  mirrored: {
    transform: [{ scaleX: -1 }],
  },
  page: {
    flex: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});
