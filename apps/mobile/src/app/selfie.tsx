// Camera with an automatic 3-2-1 countdown, then on to the signature

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { type CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { useHaptics } from '@/hooks/useHaptics';
import { t } from '@/i18n';
import { useThemeTokens } from '@signature/ui/theme';

const COUNTDOWN = 3;

export default function SelfieScreen() {
  const router = useRouter();
  const haptics = useHaptics();
  const theme = useThemeTokens();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>('front');
  const [isReady, setIsReady] = useState(false);
  const [count, setCount] = useState(COUNTDOWN);
  const [hasFailed, setHasFailed] = useState(false);

  // Ask at once: the person has just tapped "Take a selfie"
  useEffect(() => {
    if (permission?.status === 'undetermined') {
      void requestPermission();
    }
  }, [permission?.status, requestPermission]);

  useEffect(() => {
    if (!isReady || hasFailed) {
      return undefined;
    }
    let isCurrent = true;

    const takePhoto = async () => {
      try {
        const photo = await camera.current?.takePictureAsync({ quality: 0.92 });
        if (!photo) {
          throw new Error('The camera returned no photo');
        }
        if (isCurrent) {
          haptics.triggerSuccess();
          router.replace({
            pathname: '/signature-canvas',
            params: {
              photoUri: photo.uri,
              photoWidth: photo.width,
              photoHeight: photo.height,
            },
          });
        }
      } catch (error) {
        console.error('Take picture error:', error);
        if (isCurrent) {
          setHasFailed(true);
        }
      }
    };

    if (count === 0) {
      void takePhoto();
      return () => {
        isCurrent = false;
      };
    }
    haptics.triggerLight();
    const timer = setTimeout(() => setCount(count - 1), 1000);
    return () => clearTimeout(timer);
  }, [count, hasFailed, haptics, isReady, router]);

  const restart = () => {
    setHasFailed(false);
    setCount(COUNTDOWN);
  };

  const flip = () => {
    setFacing((current) => (current === 'front' ? 'back' : 'front'));
    restart();
  };

  if (!permission || permission.status === 'undetermined') {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.message}>
          <Text style={styles.title}>{t('selfie.permissionTitle')}</Text>
          <Text style={styles.text}>{t('selfie.permissionText')}</Text>
          <Button
            title={
              permission.canAskAgain
                ? t('selfie.allow')
                : t('common.openSettings')
            }
            onPress={() =>
              void (permission.canAskAgain
                ? requestPermission()
                : Linking.openSettings())
            }
            variant="action"
            fullWidth
          />
          <Button
            title={t('home.withoutPhoto')}
            onPress={() => router.replace('/signature-canvas')}
            variant="secondary"
            fullWidth
          />
          <Button
            title={t('common.back')}
            onPress={() => router.back()}
            variant="secondary"
            fullWidth
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.bar}>
        <IconButton
          icon="x"
          label={t('selfie.close')}
          onPress={() => router.back()}
        />
        <IconButton
          icon="camera-rotate"
          label={t('selfie.flip')}
          onPress={flip}
          disabled={count === 0 && !hasFailed}
        />
      </View>

      <View style={styles.preview}>
        <CameraView
          ref={camera}
          style={StyleSheet.absoluteFill}
          facing={facing}
          mode="picture"
          onCameraReady={() => setIsReady(true)}
          onMountError={() => setHasFailed(true)}
        />
        {isReady && !hasFailed && count > 0 && (
          <Animated.Text
            key={count}
            entering={ZoomIn.duration(200)}
            style={styles.count}
            accessibilityLiveRegion="assertive"
          >
            {count}
          </Animated.Text>
        )}
        {hasFailed && (
          <View style={styles.message}>
            <Text style={styles.text}>{t('selfie.failed')}</Text>
            <Button
              title={t('selfie.retry')}
              onPress={restart}
              variant="action"
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const createStyles = ({ colors, tokens }: ReturnType<typeof useThemeTokens>) =>
  StyleSheet.create({
    bar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      padding: tokens.spacing.sm,
    },
    container: {
      backgroundColor: tokens.palette.ink,
      flex: 1,
    },
    count: {
      color: tokens.palette.blanc,
      fontFamily: tokens.fonts.displayBlack,
      fontSize: 200,
      lineHeight: 240,
      textShadowColor: colors.overlay.dark,
      textShadowOffset: { height: 4, width: 0 },
      textShadowRadius: 16,
    },
    message: {
      flex: 1,
      gap: tokens.spacing.sm,
      justifyContent: 'center',
      padding: tokens.spacing.md,
    },
    // Same shape as the photo, so that nothing seen here is cut afterwards
    preview: {
      alignItems: 'center',
      aspectRatio: 3 / 4,
      justifyContent: 'center',
      overflow: 'hidden',
      width: '100%',
    },
    text: {
      color: tokens.palette.blanc,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
      lineHeight: tokens.typography.body.lineHeight,
      textAlign: 'center',
    },
    title: {
      color: tokens.palette.blanc,
      fontFamily: tokens.typography.headingL.fontFamily,
      fontSize: tokens.typography.headingL.fontSize,
      lineHeight: tokens.typography.headingL.lineHeight,
      textAlign: 'center',
    },
  });
