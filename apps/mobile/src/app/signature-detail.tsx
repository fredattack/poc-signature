// One autograph: what to take out of it, and what to note about it

import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CanvasSize, Signature, SignatureColor } from '@signature/shared/types';
import { formatLocation } from '@signature/shared/utils';
import { useThemeTokens } from '@signature/ui/theme';
import { Header } from '@/components/shared/Header';
import { SignatureCanvas } from '@/components/signature/SignatureCanvas';
import {
  BACKGROUNDS,
  DEFAULT_BACKGROUND,
  INKS,
  Swatches,
} from '@/components/signature/Swatches';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import { Toast } from '@/components/ui/Toast';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useLocation } from '@/hooks/useLocation';
import { formatDateTime, t } from '@/i18n';
import { fitInside } from '@/lib/strokes';
import {
  type ExportVariant,
  renderSignature,
} from '@/services/export/signature-image';
import { saveToPhotos, shareImage } from '@/services/sharing/share-service';
import { fileSystem } from '@/services/storage/file-system';
import { useSignaturesStore } from '@/store/signatures-store';

type Notice = { message: string; variant: 'success' | 'error' };
type Task = 'share' | 'download' | 'place' | 'edit';

const variantsOf = ({
  photoPath,
  paths,
}: Signature): { value: ExportVariant; label: string }[] => {
  // Without its strokes, only the image made at the time is left
  if (!paths?.length) {
    return [];
  }
  return photoPath
    ? [
        { value: 'signed', label: t('detail.signed') },
        { value: 'photo', label: t('detail.photo') },
        { value: 'signature', label: t('detail.signature') },
      ]
    : [
        { value: 'signed', label: t('detail.withBackground') },
        { value: 'signature', label: t('detail.signature') },
      ];
};

export default function SignatureDetailScreen() {
  const { signatureId } = useLocalSearchParams<{ signatureId: string }>();
  const signature = useSignaturesStore((state) =>
    state.signatures.find(({ id }) => id === signatureId)
  );
  const router = useRouter();

  return signature ? (
    <Detail signature={signature} />
  ) : (
    <NotFound onBack={() => router.back()} />
  );
}

const NotFound = ({ onBack }: { onBack: () => void }) => {
  const theme = useThemeTokens();
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <View style={styles.container}>
      <Header
        title={t('detail.title')}
        leftAction={<BackIcon />}
        leftLabel={t('common.back')}
        onLeftPress={onBack}
      />
      <Text style={styles.hint}>{t('detail.notFound')}</Text>
    </View>
  );
};

const BackIcon = () => (
  <Icon
    name="chevron-left"
    size="md"
    color={useThemeTokens().colors.text.primary}
  />
);

const Detail = ({ signature }: { signature: Signature }) => {
  const router = useRouter();
  const theme = useThemeTokens();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { trackSignatureEvent } = useAnalytics();
  const { requestLocation } = useLocation();
  const updateSignature = useSignaturesStore((state) => state.updateSignature);
  const removeSignature = useSignaturesStore((state) => state.removeSignature);

  const [variant, setVariant] = useState<ExportVariant>('signed');
  const [task, setTask] = useState<Task | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [stageWidth, setStageWidth] = useState(0);

  useEffect(() => {
    trackSignatureEvent('viewed', { signature_id: signature.id });
  }, [signature.id, trackSignatureEvent]);

  const run = async (
    name: Task,
    failure: string,
    action: () => Promise<Notice | void>
  ) => {
    setTask(name);
    try {
      const result = await action();
      if (result) {
        setNotice(result);
      }
    } catch (error) {
      console.error(`Signature ${name} error:`, error);
      setNotice({ message: failure, variant: 'error' });
    } finally {
      setTask(null);
    }
  };

  const exportImage = () =>
    variant === 'signed'
      ? Promise.resolve(signature.signatureImagePath)
      : renderSignature(signature, variant);

  const handleShare = () =>
    run('share', t('detail.shareFailed'), async () => {
      await shareImage(await exportImage());
    });

  const handleDownload = () =>
    run('download', t('detail.downloadFailed'), async () =>
      (await saveToPhotos(await exportImage()))
        ? { message: t('detail.downloaded'), variant: 'success' }
        : { message: t('detail.photosDenied'), variant: 'error' }
    );

  const handleAddPlace = () =>
    run('place', t('detail.placeFailed'), async () => {
      const location = await requestLocation();
      if (!location) {
        return { message: t('detail.placeFailed'), variant: 'error' };
      }
      await updateSignature(signature.id, { location });
      return undefined;
    });

  /** Change the drawing, then remake the image shown in the gallery. */
  const redraw = (changes: Partial<Signature>) =>
    run('edit', t('detail.editFailed'), async () => {
      const image = await renderSignature(
        { ...signature, ...changes },
        'signed'
      );
      await updateSignature(signature.id, {
        ...changes,
        signatureImagePath: await fileSystem.saveSignatureFile(
          image,
          signature.id
        ),
      });
      await fileSystem.deleteFile(signature.signatureImagePath);
    });

  const handleInk = (color: SignatureColor) =>
    redraw({
      signatureColor: color,
      paths: signature.paths?.map((path) => ({ ...path, color })),
    });

  const handleDelete = () => {
    Alert.alert(t('detail.deleteTitle'), t('detail.deleteText'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => {
          router.back();
          trackSignatureEvent('deleted', { signature_id: signature.id });
          void removeSignature(signature.id);
        },
      },
    ]);
  };

  const variants = variantsOf(signature);
  const isBusy = task !== null;

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Header
        title={t('detail.title')}
        leftAction={<BackIcon />}
        leftLabel={t('common.back')}
        onLeftPress={() => router.back()}
        rightAction={
          <Icon name="trash" size="md" color={theme.colors.feedback.critical} />
        }
        rightLabel={t('common.delete')}
        onRightPress={handleDelete}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <View
          style={styles.stage}
          onLayout={({ nativeEvent }) =>
            setStageWidth(nativeEvent.layout.width)
          }
        >
          <Preview signature={signature} variant={variant} width={stageWidth} />
        </View>

        {variants.length > 0 && (
          <View style={styles.tabs} accessibilityRole="radiogroup">
            {variants.map(({ value, label }) => (
              <Pressable
                key={value}
                onPress={() => setVariant(value)}
                style={[styles.tab, value === variant && styles.tabSelected]}
                accessibilityRole="radio"
                accessibilityState={{ checked: value === variant }}
              >
                <Text style={styles.tabText}>{label}</Text>
              </Pressable>
            ))}
          </View>
        )}
        {variant === 'signature' && (
          <Text style={styles.hint}>{t('detail.transparent')}</Text>
        )}

        <Button
          title={t('detail.share')}
          onPress={() => void handleShare()}
          variant="action"
          disabled={isBusy}
          loading={task === 'share'}
          icon={
            <Icon name="share" size="sm" color={theme.colors.text.onDark} />
          }
          fullWidth
        />
        <Button
          title={t('detail.download')}
          onPress={() => void handleDownload()}
          variant="secondary"
          disabled={isBusy}
          loading={task === 'download'}
          fullWidth
        />

        <Input
          label={t('detail.name')}
          placeholder={t('detail.namePlaceholder')}
          value={signature.celebrityName}
          onChangeText={(celebrityName) =>
            void updateSignature(signature.id, { celebrityName })
          }
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={100}
          returnKeyType="done"
        />

        <View style={styles.row}>
          <Text style={styles.label}>{t('detail.date')}</Text>
          <Text style={styles.value}>
            {formatDateTime(signature.capturedAt)}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>{t('detail.place')}</Text>
          {signature.location ? (
            <>
              <Text style={styles.value}>
                {formatLocation(
                  signature.location.city,
                  signature.location.country
                )}
              </Text>
              <Pressable
                onPress={() =>
                  void updateSignature(signature.id, { location: undefined })
                }
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={t('detail.removePlace')}
              >
                <Icon name="x" size="sm" color={theme.colors.text.secondary} />
              </Pressable>
            </>
          ) : (
            <Button
              title={t('detail.addPlace')}
              onPress={() => void handleAddPlace()}
              variant="ghost"
              size="small"
              disabled={isBusy}
              loading={task === 'place'}
            />
          )}
        </View>

        {variants.length > 0 && (
          <View>
            <Text style={styles.label}>{t('detail.inkTitle')}</Text>
            <Swatches
              options={INKS}
              value={signature.signatureColor}
              label="colors.ink"
              disabled={isBusy}
              onChange={(color) => void handleInk(color)}
            />
          </View>
        )}
        {variants.length > 0 && !signature.photoPath && (
          <View>
            <Text style={styles.label}>{t('detail.backgroundTitle')}</Text>
            <Swatches
              options={BACKGROUNDS}
              value={signature.backgroundColor ?? DEFAULT_BACKGROUND}
              label="colors.background"
              disabled={isBusy}
              onChange={(backgroundColor) => void redraw({ backgroundColor })}
            />
          </View>
        )}

        <Button
          title={t('detail.wallpaper')}
          onPress={() =>
            router.push({
              pathname: '/wallpaper-editor',
              params: { signatureId: signature.id },
            })
          }
          variant="secondary"
          disabled={isBusy}
          fullWidth
        />
      </ScrollView>

      <Toast
        visible={notice !== null}
        message={notice?.message ?? ''}
        variant={notice?.variant}
        onHide={() => setNotice(null)}
      />
    </SafeAreaView>
  );
};

const MAX_PREVIEW_HEIGHT = 460;

const Preview = ({
  signature,
  variant,
  width,
}: {
  signature: Signature;
  variant: ExportVariant;
  width: number;
}) => {
  const { canvasSize, paths, photoPath } = signature;
  if (!canvasSize || !paths?.length) {
    return (
      <Image
        source={{ uri: signature.signatureImagePath }}
        style={{ height: width, width }}
        resizeMode="contain"
      />
    );
  }

  const box: CanvasSize = { width, height: MAX_PREVIEW_HEIGHT };
  return (
    <SignatureCanvas
      canvasSize={canvasSize}
      width={fitInside(canvasSize, box).width}
      paths={variant === 'photo' ? [] : paths}
      photoUri={variant === 'signature' ? undefined : photoPath}
      backgroundColor={
        variant === 'signed'
          ? (signature.backgroundColor ?? DEFAULT_BACKGROUND)
          : undefined
      }
    />
  );
};

const createStyles = ({ colors, tokens }: ReturnType<typeof useThemeTokens>) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.surface.background,
      flex: 1,
    },
    content: {
      gap: tokens.spacing.sm,
      padding: tokens.spacing.sm,
      paddingBottom: tokens.spacing.xl,
    },
    hint: {
      color: colors.text.secondary,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
      lineHeight: tokens.typography.body.lineHeight,
      textAlign: 'center',
    },
    label: {
      color: colors.text.secondary,
      fontFamily: tokens.typography.caption.fontFamily,
      fontSize: tokens.typography.caption.fontSize,
      lineHeight: tokens.typography.caption.lineHeight,
    },
    row: {
      alignItems: 'center',
      borderBottomColor: colors.border.subtle,
      borderBottomWidth: 1,
      flexDirection: 'row',
      gap: tokens.spacing.xs,
      justifyContent: 'space-between',
      minHeight: tokens.layout.touchTarget,
    },
    // Mid-tone, so that a white or a black signature shows without its photo
    stage: {
      alignItems: 'center',
      backgroundColor: colors.brand.secondary,
      borderColor: colors.border.contour,
      borderRadius: tokens.radii.regular,
      borderWidth: tokens.contour.thick,
      overflow: 'hidden',
    },
    tab: {
      alignItems: 'center',
      borderRadius: tokens.radii.full,
      flex: 1,
      justifyContent: 'center',
      minHeight: tokens.layout.touchTarget,
      paddingHorizontal: tokens.spacing.micro,
    },
    tabSelected: {
      backgroundColor: tokens.palette.jaune,
    },
    tabText: {
      color: colors.text.primary,
      fontFamily: tokens.typography.caption.fontFamily,
      fontSize: tokens.typography.caption.fontSize,
      lineHeight: tokens.typography.caption.lineHeight,
      textAlign: 'center',
    },
    tabs: {
      backgroundColor: colors.surface.card,
      borderColor: colors.border.contour,
      borderRadius: tokens.radii.full,
      borderWidth: tokens.contour.thin,
      flexDirection: 'row',
    },
    value: {
      color: colors.text.primary,
      flex: 1,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
      textAlign: 'right',
    },
  });
