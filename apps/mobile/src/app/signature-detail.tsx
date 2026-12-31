// One autograph: change its ink, take it out of the app, or take it down

import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, Text, View } from '@/components/design/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { Signature, SignatureColor } from '@signature/shared/types';
import { fonts, palette } from '@signature/ui/theme';
import { RoundButton, TextLink } from '@/components/design/Buttons';
import { Dialog } from '@/components/design/Dialog';
import { useNotice } from '@/components/design/Notice';
import {
  Polaroid,
  polaroidRoom,
  Segments,
  TopBar,
} from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { Autograph } from '@/components/signature/Autograph';
import { Inks } from '@/components/signature/Inks';
import { Icon, type IconName } from '@/components/ui/Icon';
import { variantOptions } from '@/constants/variants';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useImageExport } from '@/hooks/useImageExport';
import { formatDate, t } from '@/i18n';
import {
  type ExportVariant,
  renderSignature,
} from '@/services/export/signature-image';
import { fileSystem } from '@/services/storage/file-system';
import { pictureSize } from '@/lib/strokes';
import { useSignaturesStore } from '@/store/signatures-store';

export default function SignatureDetailScreen() {
  const { signatureId } = useLocalSearchParams<{ signatureId: string }>();
  const signature = useSignaturesStore((state) =>
    state.signatures.find(({ id }) => id === signatureId)
  );
  return (
    <Screen background={palette.eau}>
      {signature ? <Detail signature={signature} /> : <NotFound />}
    </Screen>
  );
}

const NotFound = () => {
  const router = useRouter();
  return (
    <>
      <TopBar>
        <RoundButton
          icon="chevron-left"
          label={t('common.back')}
          onPress={() => router.back()}
        />
      </TopBar>
      <Text style={[text.body, styles.notFound]}>{t('detail.notFound')}</Text>
    </>
  );
};

const Detail = ({ signature }: { signature: Signature }) => {
  const router = useRouter();
  const { bottom, isLying, textWidth, room } = useStage();
  const { trackSignatureEvent } = useAnalytics();
  const { show, notice } = useNotice();
  const { task, share, save, photosDialog } = useImageExport(show);
  const updateSignature = useSignaturesStore((state) => state.updateSignature);
  const removeSignature = useSignaturesStore((state) => state.removeSignature);
  const [variant, setVariant] = useState<ExportVariant>('signed');
  const [isRedrawing, setIsRedrawing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    trackSignatureEvent('viewed', { signature_id: signature.id });
  }, [signature.id, trackSignatureEvent]);

  const hasStrokes = Boolean(signature.paths?.length);
  const isBusy = task !== null || isRedrawing;

  const makeImage = () =>
    variant === 'signed'
      ? Promise.resolve(signature.signatureImagePath)
      : renderSignature(signature, variant);

  /** Change the ink, then remake the image shown on the wall. */
  const changeInk = async (color: SignatureColor) => {
    setIsRedrawing(true);
    try {
      const paths = signature.paths?.map((path) => ({ ...path, color }));
      const image = await renderSignature({ ...signature, paths }, 'signed');
      await updateSignature(signature.id, {
        paths,
        signatureColor: color,
        signatureImagePath: await fileSystem.saveSignatureFile(
          image,
          signature.id
        ),
      });
      await fileSystem.deleteFile(signature.signatureImagePath);
    } catch (error) {
      console.error('Signature edit error:', error);
      show(t('detail.editFailed'));
    } finally {
      setIsRedrawing(false);
    }
  };

  const takeDown = () => {
    setIsDeleting(false);
    router.back();
    trackSignatureEvent('deleted', { signature_id: signature.id });
    void removeSignature(signature.id);
  };

  const place = [
    signature.placeType && t(`places.${signature.placeType}`),
    signature.location?.city,
    formatDate(signature.capturedAt),
  ]
    .filter(Boolean)
    .join(', ');

  const size = pictureSize(
    signature,
    isLying ? textWidth - 110 : 236,
    isLying ? polaroidRoom(room) : undefined
  );
  const bar = (
    <TopBar>
      <RoundButton
        icon="chevron-left"
        label={t('common.back')}
        onPress={() => router.back()}
      />
      <Text style={styles.name} accessibilityRole="header" numberOfLines={1}>
        {signature.celebrityName || t('common.unnamed')}
      </Text>
      <RoundButton
        icon="pencil"
        label={t('detail.edit')}
        onPress={() =>
          router.push({
            pathname: '/who',
            params: { mode: 'edit', signatureId: signature.id },
          })
        }
      />
    </TopBar>
  );
  const picture = (
    <View style={styles.stage}>
      <Polaroid imageWidth={size.width} imageHeight={size.height} tilt={-3}>
        <Autograph drawing={signature} variant={variant} size={size} />
      </Polaroid>
      {hasStrokes && variant !== 'photo' && (
        <Inks
          value={signature.signatureColor}
          onChange={(ink) => void changeInk(ink)}
          disabled={isBusy}
          isColumn
        />
      )}
    </View>
  );
  const sheet = (
    <View
      style={[
        styles.sheet,
        isLying ? styles.sheetLying : { paddingBottom: bottom - 10 },
      ]}
    >
      {signature.photoPath && hasStrokes && (
        <Segments
          options={variantOptions()}
          value={variant}
          onChange={setVariant}
          background={palette.sauge100}
        />
      )}
      <View style={styles.tiles}>
        <Tile
          icon="export"
          title={t('detail.share')}
          disabled={isBusy}
          onPress={() =>
            variant === 'signed'
              ? router.push({
                  pathname: '/share',
                  params: { origin: 'detail', signatureId: signature.id },
                })
              : void share(makeImage)
          }
        />
        <Tile
          icon="phone"
          title={t('detail.wallpaper')}
          disabled={isBusy}
          onPress={() =>
            router.push({
              pathname: '/wallpaper-editor',
              params: { signatureId: signature.id },
            })
          }
        />
        <Tile
          icon="download"
          title={t('detail.save')}
          disabled={isBusy}
          onPress={() => void save(makeImage)}
        />
      </View>
      <View style={styles.foot}>
        <Text style={[text.body, styles.place]} numberOfLines={2}>
          {place}
        </Text>
        <TextLink
          title={t('common.delete')}
          color={palette.brique}
          onPress={() => setIsDeleting(true)}
        />
      </View>
    </View>
  );
  const over = (
    <>
      {notice}
      {photosDialog}
      <Dialog
        isOpen={isDeleting}
        title={t('detail.deleteTitle')}
        message={t('detail.deleteText')}
        keep={t('detail.keep')}
        onKeep={() => setIsDeleting(false)}
        leave={t('common.delete')}
        onLeave={takeDown}
        onClose={() => setIsDeleting(false)}
      />
    </>
  );
  if (isLying) {
    return (
      <>
        <SideBySide bar={bar} picture={picture}>
          {sheet}
        </SideBySide>
        {over}
      </>
    );
  }

  return (
    <View style={styles.page}>
      {bar}
      {picture}
      {sheet}
      {over}
    </View>
  );
};

const Tile = ({
  icon,
  title,
  disabled,
  onPress,
}: {
  icon: IconName;
  title: string;
  disabled: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [
      styles.tile,
      (pressed || disabled) && styles.tilePressed,
    ]}
    accessibilityRole="button"
    accessibilityState={{ disabled }}
  >
    <Icon name={icon} size={26} weight="bold" color={palette.ink} />
    <Text style={styles.tileText} numberOfLines={1} adjustsFontSizeToFit>
      {title}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  foot: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  name: {
    color: palette.ink,
    flex: 1,
    fontFamily: fonts.displayBlack,
    fontSize: 26,
    letterSpacing: -0.8,
    textAlign: 'center',
  },
  notFound: {
    marginTop: 40,
    textAlign: 'center',
  },
  page: {
    flex: 1,
  },
  place: {
    flex: 1,
  },
  sheet: {
    backgroundColor: palette.creme,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    gap: 16,
    paddingHorizontal: 24,
    paddingTop: 22,
  },
  sheetLying: {
    borderRadius: 28,
    marginHorizontal: 12,
    paddingBottom: 10,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  stage: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 18,
    justifyContent: 'center',
  },
  tile: {
    alignItems: 'center',
    backgroundColor: palette.sauge100,
    borderRadius: 20,
    flex: 1,
    gap: 6,
    height: 80,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tilePressed: {
    opacity: 0.6,
  },
  tileText: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  tiles: {
    flexDirection: 'row',
    gap: 10,
  },
});
