// The star signs here, on the selfie when there is one

import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CanvasSize, SignatureColor } from '@signature/shared/types';
import { useThemeTokens } from '@signature/ui/theme';
import { SignatureCanvas } from '@/components/signature/SignatureCanvas';
import {
  BACKGROUNDS,
  DEFAULT_BACKGROUND,
  INKS,
  Swatches,
} from '@/components/signature/Swatches';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useHaptics } from '@/hooks/useHaptics';
import { useSignature } from '@/hooks/useSignature';
import { t } from '@/i18n';
import { BLANK_CANVAS, canvasForPhoto, fitInside } from '@/lib/strokes';

type Params = {
  photoUri?: string;
  photoWidth?: string;
  photoHeight?: string;
};

export default function SignatureCanvasScreen() {
  const router = useRouter();
  const { photoUri, photoWidth, photoHeight } = useLocalSearchParams<Params>();
  const theme = useThemeTokens();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const haptics = useHaptics();
  const { trackSignatureEvent } = useAnalytics();
  const [available, setAvailable] = useState<CanvasSize | null>(null);

  const canvasSize = photoUri
    ? canvasForPhoto({
        width: Number(photoWidth),
        height: Number(photoHeight),
      })
    : BLANK_CANVAS;

  const signature = useSignature({
    canvasSize,
    photoUri,
    initialColor: photoUri ? SignatureColor.White : SignatureColor.Black,
    initialBackground: photoUri ? undefined : DEFAULT_BACKGROUND,
  });
  const isEmpty = signature.paths.length === 0;

  useEffect(() => {
    trackSignatureEvent('started');
  }, [trackSignatureEvent]);

  const confirmLeave = (leave: () => void) => {
    if (isEmpty) {
      leave();
      return;
    }
    Alert.alert(t('sign.leaveTitle'), t('sign.leaveText'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('sign.leave'), style: 'destructive', onPress: leave },
    ]);
  };

  const handleDone = async () => {
    const saved = await signature.save();
    if (saved) {
      haptics.triggerSuccess();
      router.replace({
        pathname: '/signature-detail',
        params: { signatureId: saved.id },
      });
    } else {
      haptics.triggerError();
      Alert.alert(t('common.error'), t('sign.failed'));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.bar}>
        <IconButton
          icon="x"
          label={t('selfie.close')}
          onPress={() => confirmLeave(() => router.back())}
        />
        <Text style={styles.title} numberOfLines={1}>
          {photoUri ? t('sign.onPhoto') : t('sign.blank')}
        </Text>
        <IconButton
          icon="undo"
          label={t('sign.undo')}
          onPress={() => {
            haptics.triggerLight();
            signature.undo();
          }}
          disabled={isEmpty}
        />
        <IconButton
          icon="trash"
          label={t('sign.clear')}
          onPress={() => {
            haptics.triggerMedium();
            signature.clear();
          }}
          disabled={isEmpty}
        />
      </View>

      <View
        style={styles.stage}
        onLayout={({ nativeEvent }) => setAvailable(nativeEvent.layout)}
      >
        {available && (
          <SignatureCanvas
            canvasSize={canvasSize}
            width={fitInside(canvasSize, available).width}
            paths={signature.paths}
            color={signature.color}
            photoUri={photoUri}
            backgroundColor={signature.backgroundColor}
            accessibilityLabel={t('sign.canvas')}
            onBeginStroke={haptics.triggerLight}
            onStrokeComplete={signature.addPath}
          />
        )}
      </View>

      <View style={styles.footer}>
        <Swatches
          options={INKS}
          value={signature.color}
          label="colors.ink"
          onChange={signature.changeColor}
        />
        {!photoUri && (
          <Swatches
            options={BACKGROUNDS}
            value={signature.backgroundColor ?? DEFAULT_BACKGROUND}
            label="colors.background"
            onChange={signature.setBackgroundColor}
          />
        )}
        <View style={styles.actions}>
          {photoUri && (
            <View style={styles.action}>
              <Button
                title={t('sign.retake')}
                onPress={() => confirmLeave(() => router.replace('/selfie'))}
                variant="secondary"
                disabled={signature.isSaving}
              />
            </View>
          )}
          <View style={styles.action}>
            <Button
              title={t('sign.done')}
              onPress={() => void handleDone()}
              variant="action"
              disabled={isEmpty}
              loading={signature.isSaving}
              accessibilityLabel={
                signature.isSaving ? t('sign.saving') : t('sign.done')
              }
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const createStyles = ({ colors, tokens }: ReturnType<typeof useThemeTokens>) =>
  StyleSheet.create({
    action: {
      flex: 1,
    },
    actions: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      gap: tokens.spacing.xs,
    },
    bar: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: tokens.spacing.xs,
      paddingBottom: tokens.spacing.xs,
      paddingHorizontal: tokens.spacing.sm,
    },
    container: {
      backgroundColor: colors.surface.background,
      flex: 1,
    },
    footer: {
      alignItems: 'center',
      gap: tokens.spacing.xs,
      padding: tokens.spacing.sm,
    },
    stage: {
      alignItems: 'center',
      flex: 1,
      justifyContent: 'center',
    },
    title: {
      color: colors.text.primary,
      flex: 1,
      fontFamily: tokens.typography.headingM.fontFamily,
      fontSize: tokens.typography.headingM.fontSize,
      lineHeight: tokens.typography.headingM.lineHeight,
    },
  });
