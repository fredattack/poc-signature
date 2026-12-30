import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewInstance,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { captureRef } from 'react-native-view-shot';
import { Signature } from '@signature/shared/types';
import { useThemeTokens } from '@signature/ui/theme';
import { Header } from '@/components/shared/Header';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Toast } from '@/components/ui/Toast';
import { Toggle } from '@/components/ui/Toggle';
import { Wallpaper } from '@/components/wallpaper/Wallpaper';
import { getFreeTemplates } from '@/constants/templates';
import { t, type TranslationKey } from '@/i18n';
import { renderSignature } from '@/services/export/signature-image';
import { saveToPhotos, shareImage } from '@/services/sharing/share-service';
import { useSignaturesStore } from '@/store/signatures-store';

const TEMPLATES = getFreeTemplates();
const TEMPLATE_NAMES: Record<string, TranslationKey> = {
  'minimal-white': 'wallpaper.white',
  'elegant-black': 'wallpaper.elegant',
  'modern-gradient': 'wallpaper.gradient',
  'colorful-pop': 'wallpaper.pop',
  'dark-mode': 'wallpaper.night',
};
const PREVIEW_WIDTH = 240;

export default function WallpaperEditorScreen() {
  const { signatureId } = useLocalSearchParams<{ signatureId: string }>();
  const signature = useSignaturesStore((state) =>
    state.signatures.find(({ id }) => id === signatureId)
  );
  return signature ? <Editor signature={signature} /> : null;
}

type Notice = { message: string; variant: 'success' | 'error' };

const Editor = ({ signature }: { signature: Signature }) => {
  const router = useRouter();
  const theme = useThemeTokens();
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => createStyles(theme, insets.bottom),
    [theme, insets.bottom]
  );

  const wallpaper = useRef<ViewInstance | null>(null);
  const [templateId, setTemplateId] = useState(TEMPLATES[0]?.id);
  const [backgroundUri, setBackgroundUri] = useState<string>();
  const [strokesUri, setStrokesUri] = useState<string>();
  const [showName, setShowName] = useState(true);
  const [showDate, setShowDate] = useState(true);
  const [showPlace, setShowPlace] = useState(true);
  const [task, setTask] = useState<'share' | 'download' | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const screen = Dimensions.get('screen');
  const scale = PREVIEW_WIDTH / screen.width;
  const template = TEMPLATES.find(({ id }) => id === templateId);

  useEffect(() => {
    if (!signature.photoPath && signature.paths?.length) {
      renderSignature(signature, 'signature').then(setStrokesUri, (error) =>
        console.error('Wallpaper strokes error:', error)
      );
    }
  }, [signature]);

  const pickBackground = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    });
    setBackgroundUri(result.assets?.[0]?.uri ?? backgroundUri);
  };

  // Made again each time, so that it always matches the preview
  const createImage = () =>
    captureRef(wallpaper, { format: 'jpg', quality: 0.95 });

  const handleShare = async () => {
    setTask('share');
    try {
      await shareImage(await createImage());
    } catch (error) {
      console.error('Share wallpaper error:', error);
      setNotice({ message: t('detail.shareFailed'), variant: 'error' });
    } finally {
      setTask(null);
    }
  };

  const handleDownload = async () => {
    setTask('download');
    try {
      const isSaved = await saveToPhotos(await createImage());
      setNotice(
        isSaved
          ? { message: t('detail.downloaded'), variant: 'success' }
          : { message: t('detail.photosDenied'), variant: 'error' }
      );
    } catch (error) {
      console.error('Save wallpaper error:', error);
      setNotice({ message: t('detail.downloadFailed'), variant: 'error' });
    } finally {
      setTask(null);
    }
  };

  const toggles = [
    {
      label: t('wallpaper.showName'),
      value: showName,
      onToggle: setShowName,
      isUseful: signature.celebrityName !== '',
    },
    {
      label: t('wallpaper.showDate'),
      value: showDate,
      onToggle: setShowDate,
      isUseful: true,
    },
    {
      label: t('wallpaper.showPlace'),
      value: showPlace,
      onToggle: setShowPlace,
      isUseful: signature.location !== undefined,
    },
  ].filter(({ isUseful }) => isUseful);

  return (
    <View style={styles.container}>
      <Header
        title={t('wallpaper.title')}
        leftAction={
          <Icon name="x" size="md" color={theme.colors.text.primary} />
        }
        leftLabel={t('selfie.close')}
        onLeftPress={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.frame,
            { height: screen.height * scale, width: PREVIEW_WIDTH },
          ]}
        >
          {template && (
            // Full size and only shown smaller: exported at the screen's size
            <View style={[styles.scaled, { transform: [{ scale }] }]}>
              <View
                ref={wallpaper}
                collapsable={false}
                style={{ height: screen.height, width: screen.width }}
              >
                <Wallpaper
                  signature={signature}
                  template={template}
                  width={screen.width}
                  height={screen.height}
                  strokesUri={strokesUri}
                  backgroundUri={backgroundUri}
                  showName={showName}
                  showDate={showDate}
                  showPlace={showPlace}
                />
              </View>
            </View>
          )}
        </View>

        <View style={styles.templates}>
          {TEMPLATES.map(({ id, style }) => (
            <Pressable
              key={id}
              onPress={() => setTemplateId(id)}
              style={[
                styles.template,
                {
                  backgroundColor:
                    style.gradient?.colors[0] ?? style.backgroundColor,
                },
                id === templateId && styles.templateSelected,
              ]}
              accessibilityRole="radio"
              accessibilityState={{ checked: id === templateId }}
              accessibilityLabel={t(TEMPLATE_NAMES[id] ?? 'wallpaper.style')}
            >
              <Text style={[styles.sample, { color: style.textColor }]}>
                Aa
              </Text>
            </Pressable>
          ))}
        </View>
        <Button
          title={
            backgroundUri ? t('wallpaper.removeImage') : t('wallpaper.image')
          }
          onPress={() =>
            backgroundUri ? setBackgroundUri(undefined) : void pickBackground()
          }
          variant="ghost"
          size="small"
        />

        {toggles.map(({ label, value, onToggle }) => (
          <View key={label} style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <Toggle
              value={value}
              onToggle={onToggle}
              accessibilityLabel={label}
            />
          </View>
        ))}

        <Button
          title={t('detail.download')}
          onPress={() => void handleDownload()}
          variant="action"
          disabled={task !== null}
          loading={task === 'download'}
          fullWidth
        />
        <Button
          title={t('detail.share')}
          onPress={() => void handleShare()}
          variant="secondary"
          disabled={task !== null}
          loading={task === 'share'}
          fullWidth
        />
        <Text style={styles.hint}>{t('wallpaper.howTo')}</Text>
      </ScrollView>
      <Toast
        visible={notice !== null}
        message={notice?.message ?? ''}
        variant={notice?.variant}
        onHide={() => setNotice(null)}
      />
    </View>
  );
};

const createStyles = (
  { colors, tokens }: ReturnType<typeof useThemeTokens>,
  bottomInset: number
) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.surface.background,
      flex: 1,
    },
    content: {
      gap: tokens.spacing.sm,
      padding: tokens.spacing.sm,
      paddingBottom: tokens.spacing.md + bottomInset,
    },
    frame: {
      alignSelf: 'center',
      borderColor: colors.border.contour,
      borderRadius: tokens.radii.generous,
      borderWidth: tokens.contour.thick,
      boxSizing: 'content-box',
      overflow: 'hidden',
    },
    hint: {
      color: colors.text.secondary,
      fontFamily: tokens.typography.legal.fontFamily,
      fontSize: tokens.typography.legal.fontSize,
      lineHeight: tokens.typography.legal.lineHeight,
      textAlign: 'center',
    },
    label: {
      color: colors.text.primary,
      flex: 1,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
    },
    row: {
      alignItems: 'center',
      flexDirection: 'row',
      minHeight: tokens.layout.touchTarget,
    },
    sample: {
      fontFamily: tokens.fonts.bold,
      fontSize: tokens.typography.body.fontSize,
    },
    scaled: {
      transformOrigin: 'top left',
    },
    template: {
      alignItems: 'center',
      borderColor: colors.border.contour,
      borderRadius: tokens.radii.mild,
      borderWidth: tokens.contour.thin,
      height: 52,
      justifyContent: 'center',
      width: 52,
    },
    templateSelected: {
      borderColor: colors.brand.action,
      borderWidth: 5,
    },
    templates: {
      flexDirection: 'row',
      gap: tokens.spacing.xs,
      justifyContent: 'center',
    },
  });
