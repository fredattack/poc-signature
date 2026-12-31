// One autograph: change its ink, take it out of the app, or take it down

import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, Text, View } from '@/components/design/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { Signature } from '@signature/shared/types';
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
import { Icon, type IconName } from '@/components/ui/Icon';
import { HAS_PLUS_TRIAL } from '@/constants/app';
import { variantOptions } from '@/constants/variants';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useImageExport } from '@/hooks/useImageExport';
import { formatDate, t } from '@/i18n';
import {
  type ExportVariant,
  renderSignature,
} from '@/services/export/signature-image';
import { pictureSize } from '@/lib/strokes';
import { usePlusStore } from '@/store/plus-store';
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
  const { bottom, isLying, pictureWidth, room } = useStage();
  const { trackSignatureEvent } = useAnalytics();
  const { show, notice } = useNotice();
  const { task, share, save, photosDialog } = useImageExport(show);
  const { isPlus, setTrial } = usePlusStore();
  const removeSignature = useSignaturesStore((state) => state.removeSignature);
  const [variant, setVariant] = useState<ExportVariant>('signed');
  const [isPlusOffered, setIsPlusOffered] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    trackSignatureEvent('viewed', { signature_id: signature.id });
  }, [signature.id, trackSignatureEvent]);

  const hasStrokes = Boolean(signature.canvasSize && signature.paths?.length);
  const isBusy = task !== null;

  const makeImage = () =>
    variant === 'signed'
      ? Promise.resolve(signature.signatureImagePath)
      : renderSignature(signature, variant);

  const openEditor = () => {
    if (isPlus) {
      router.push({
        pathname: '/signature-edit',
        params: { signatureId: signature.id },
      });
    } else {
      setIsPlusOffered(true);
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
    isLying ? pictureWidth - 56 : 262,
    isLying ? polaroidRoom(room) : undefined
  );
  const back = (
    <RoundButton
      icon="chevron-left"
      label={t('common.back')}
      onPress={() => router.back()}
    />
  );
  const name = (
    <Text
      style={[styles.name, isLying && styles.nameLying]}
      accessibilityRole="header"
      numberOfLines={1}
    >
      {signature.celebrityName || t('common.unnamed')}
    </Text>
  );
  const correct = (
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
  );
  const picture = (
    <View style={styles.stage}>
      <Polaroid imageWidth={size.width} imageHeight={size.height} tilt={-3}>
        <Autograph drawing={signature} variant={variant} size={size} />
      </Polaroid>
    </View>
  );
  const sheet = (
    <View
      style={[
        styles.sheet,
        isLying ? styles.sheetLying : { paddingBottom: bottom - 10 },
      ]}
    >
      {isLying && (
        <View style={styles.head}>
          {name}
          {correct}
        </View>
      )}
      {signature.photoPath && hasStrokes && (
        <Segments
          options={variantOptions()}
          value={variant}
          onChange={setVariant}
          background={palette.sauge100}
        />
      )}
      <View style={[styles.tiles, isLying && styles.tilesLying]}>
        {hasStrokes && (
          <Tile
            icon="sparkle"
            title={t('detail.retouch')}
            disabled={isBusy}
            onPress={openEditor}
          />
        )}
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
        isOpen={isPlusOffered}
        title={t('plus.title')}
        message={`${t('plus.text')} ${t(HAS_PLUS_TRIAL ? 'plus.trialText' : 'plus.soon')}`}
        keep={t(HAS_PLUS_TRIAL ? 'plus.try' : 'plus.ok')}
        onKeep={() => {
          setIsPlusOffered(false);
          if (HAS_PLUS_TRIAL) {
            setTrial(true);
            router.push({
              pathname: '/signature-edit',
              params: { signatureId: signature.id },
            });
          }
        }}
        leave={t('common.later')}
        onLeave={() => setIsPlusOffered(false)}
        isLeavingHarmless
        onClose={() => setIsPlusOffered(false)}
      />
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
        <SideBySide corner={back} picture={picture} sheet={palette.creme}>
          {sheet}
        </SideBySide>
        {over}
      </>
    );
  }

  return (
    <View style={styles.page}>
      <TopBar>
        {back}
        {name}
        {correct}
      </TopBar>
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
}) => {
  const { isLying } = useStage();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.tile,
        isLying && styles.tileLying,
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
};

const styles = StyleSheet.create({
  foot: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  head: {
    alignItems: 'center',
    flexDirection: 'row',
    marginRight: -12,
  },
  name: {
    color: palette.ink,
    flex: 1,
    fontFamily: fonts.displayBlack,
    fontSize: 26,
    letterSpacing: -0.8,
    textAlign: 'center',
  },
  nameLying: {
    fontSize: 30,
    textAlign: 'left',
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
    backgroundColor: 'transparent',
    gap: 14,
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  stage: {
    alignItems: 'center',
    flex: 1,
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
  tileLying: {
    flexBasis: '45%',
    flexDirection: 'row',
    flexGrow: 1,
    gap: 8,
    height: 60,
    paddingHorizontal: 10,
  },
  tilePressed: {
    opacity: 0.6,
  },
  tileText: {
    color: palette.ink,
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  tiles: {
    flexDirection: 'row',
    gap: 8,
  },
  tilesLying: {
    flexWrap: 'wrap',
  },
});
