// The star signs here, on the selfie when there is one

import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '@/components/design/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, RoundButton, TextLink } from '@/components/design/Buttons';
import { Dialog } from '@/components/design/Dialog';
import { useNotice } from '@/components/design/Notice';
import { TopBar, TrialBadge } from '@/components/design/Pieces';
import {
  Screen,
  SideBySide,
  usePictureWidth,
  useStage,
} from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { DEFAULT_INK, Inks } from '@/components/signature/Inks';
import { SignatureCanvas } from '@/components/signature/SignatureCanvas';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useHaptics } from '@/hooks/useHaptics';
import { useSignature } from '@/hooks/useSignature';
import { useTrialEnd } from '@/hooks/useTrialEnd';
import { t } from '@/i18n';
import { useBackButton } from '@/lib/navigation';
import {
  BLANK_CANVAS,
  CANVAS_UNITS,
  canvasForPhoto,
  fitInside,
} from '@/lib/strokes';
import { useTrialStore } from '@/store/trial-store';

type Params = {
  mode?: string;
  photoUri?: string;
  photoWidth?: string;
  photoHeight?: string;
};

const AREA_WIDTH = 342;
const HERE_WIDTH = 320;
const HERE_LYING = 240;
/** Held sideways, the tools take little: the rest is for the signature. */
const RAIL = 150;

export default function SignatureCanvasScreen() {
  return (
    <Screen background={palette.creme}>
      <Sign />
    </Screen>
  );
}

const Sign = () => {
  const router = useRouter();
  const { mode, photoUri, photoWidth, photoHeight } =
    useLocalSearchParams<Params>();
  const isTrial = mode === 'trial';
  const { bottom, isLying, room } = useStage();
  const lyingWidth = usePictureWidth(RAIL);
  const haptics = useHaptics();
  const { show, notice } = useNotice();
  const { trackSignatureEvent } = useAnalytics();
  const endTrial = useTrialEnd();
  const setTrial = useTrialStore((state) => state.setDrawing);
  const [isLeaving, setIsLeaving] = useState(false);

  // The page keeps its shape if the phone turns: the strokes are on it
  const [canvasSize] = useState(() =>
    photoUri
      ? canvasForPhoto({
          width: Number(photoWidth),
          height: Number(photoHeight),
        })
      : isLying
        ? { width: CANVAS_UNITS, height: (CANVAS_UNITS * room) / lyingWidth }
        : BLANK_CANVAS
  );
  const signature = useSignature({
    canvasSize,
    photoUri,
    initialColor: DEFAULT_INK,
    initialBackground: photoUri ? undefined : palette.blanc,
  });
  const isEmpty = signature.paths.length === 0;

  useEffect(() => {
    trackSignatureEvent('started');
  }, [trackSignatureEvent]);

  const leave = useCallback(() => {
    setIsLeaving(false);
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }, [router]);

  const askToLeave = useCallback(
    () => (isEmpty && !photoUri ? leave() : setIsLeaving(true)),
    [isEmpty, leave, photoUri]
  );
  useBackButton(askToLeave);

  const finish = async () => {
    if (isTrial) {
      haptics.triggerSuccess();
      setTrial({
        id: 'trial',
        paths: signature.paths,
        canvasSize,
        photoPath: photoUri,
        backgroundColor: signature.backgroundColor,
      });
      router.replace({ pathname: '/souvenir', params: { mode: 'trial' } });
      return;
    }
    const saved = await signature.save();
    if (saved) {
      haptics.triggerSuccess();
      router.replace({
        pathname: '/souvenir',
        params: { signatureId: saved.id },
      });
    } else {
      haptics.triggerError();
      show(t('sign.failed'));
    }
  };

  const area = fitInside(
    canvasSize,
    isLying
      ? { width: lyingWidth, height: room }
      : { width: AREA_WIDTH, height: (AREA_WIDTH * 4) / 3 }
  );

  // The invitation must fit in a narrow photo too
  const hereSize = Math.min(isLying ? 40 : 54, (area.width - 66) / 4.2);
  const hereSide = Math.max(
    20,
    (area.width - (isLying ? HERE_LYING : HERE_WIDTH)) / 2
  );

  const close = !isTrial && (
    <RoundButton icon="x" label={t('common.close')} onPress={askToLeave} />
  );
  const other = isTrial ? (
    <TextLink title={t('training.skip')} onPress={endTrial} />
  ) : (
    photoUri && (
      <TextLink
        title={t('sign.retake')}
        onPress={() => router.replace('/selfie')}
      />
    )
  );
  const texts = (
    <View style={!isLying && styles.texts}>
      <Text
        style={[text.title, styles.title, isLying && styles.titleLying]}
        accessibilityRole="header"
        numberOfLines={isLying ? 2 : 1}
        adjustsFontSizeToFit
      >
        {t(isTrial ? 'sign.trialTitle' : 'sign.title')}
      </Text>
      {!isLying && (
        <Text style={text.body}>
          {t(isTrial ? 'sign.trialText' : 'sign.text')}
        </Text>
      )}
    </View>
  );
  const canvas = (
    <View style={styles.area}>
      <SignatureCanvas
        canvasSize={canvasSize}
        width={area.width}
        paths={signature.paths}
        color={signature.color}
        photoUri={photoUri}
        backgroundColor={signature.backgroundColor}
        accessibilityLabel={t('sign.canvas')}
        onStrokeComplete={signature.addPath}
      />
      {isEmpty && (
        <View
          style={[
            styles.here,
            isLying && styles.hereLying,
            { left: hereSide, right: hereSide },
          ]}
          pointerEvents="none"
        >
          <Text
            style={[
              styles.hereText,
              { fontSize: hereSize, lineHeight: hereSize * 1.37 },
            ]}
            numberOfLines={1}
          >
            {t('sign.here')}
          </Text>
        </View>
      )}
    </View>
  );
  const tools = (
    <View style={[styles.tools, isLying && styles.toolsLying]}>
      <Inks
        value={signature.color}
        onChange={signature.changeColor}
        isSquare={isLying}
      />
      <View style={styles.pair}>
        <RoundButton
          icon="undo"
          label={t('sign.undo')}
          background={palette.sauge100}
          disabled={isEmpty}
          onPress={() => {
            haptics.triggerLight();
            signature.undo();
          }}
        />
        <RoundButton
          icon="trash"
          label={t('sign.clear')}
          background={palette.sauge100}
          disabled={isEmpty}
          onPress={() => {
            haptics.triggerMedium();
            signature.clear();
          }}
        />
      </View>
    </View>
  );
  const done = (
    <PillButton
      title={t('sign.done')}
      onPress={() => void finish()}
      disabled={isEmpty}
      loading={signature.isSaving}
      style={isLying ? styles.doneLying : styles.done}
    />
  );
  const over = (
    <>
      {notice}
      <Dialog
        isOpen={isLeaving}
        title={t('sign.leaveTitle')}
        message={t('sign.leaveText')}
        keep={t('sign.stay')}
        onKeep={() => setIsLeaving(false)}
        leave={t('sign.leave')}
        onLeave={leave}
        onClose={() => setIsLeaving(false)}
      />
    </>
  );
  if (isLying) {
    return (
      <>
        <SideBySide
          corner={close}
          picture={canvas}
          sheet={palette.blanc}
          panelWidth={RAIL}
        >
          {other}
          {texts}
          {tools}
          {done}
        </SideBySide>
        {over}
      </>
    );
  }

  return (
    <View style={[styles.page, { paddingBottom: bottom }]}>
      <TopBar>
        {close || (
          <View style={styles.badge}>
            <TrialBadge
              title={t('training.badge')}
              background={palette.sauge100}
            />
          </View>
        )}
        {other}
      </TopBar>
      {texts}
      <View style={styles.stage}>{canvas}</View>
      {tools}
      {done}
      {over}
    </View>
  );
};

const styles = StyleSheet.create({
  area: {
    backgroundColor: palette.blanc,
    borderRadius: 20,
    boxShadow: '0 10px 24px rgba(30, 34, 15, 0.18)',
    overflow: 'hidden',
  },
  badge: {
    marginLeft: 12,
  },
  done: {
    marginHorizontal: 24,
  },
  doneLying: {
    paddingHorizontal: 12,
  },
  here: {
    alignItems: 'center',
    backgroundColor: 'rgba(44, 44, 44, 0.62)',
    borderColor: palette.blanc,
    borderRadius: 14,
    borderStyle: 'dashed',
    borderWidth: 3,
    bottom: 20,
    height: 118,
    justifyContent: 'center',
    position: 'absolute',
  },
  hereLying: {
    bottom: 14,
    height: 80,
  },
  hereText: {
    color: palette.blanc,
    fontFamily: fonts.handwriting,
    paddingHorizontal: 10,
    transform: [{ rotate: '-6deg' }],
  },
  page: {
    flex: 1,
  },
  pair: {
    flexDirection: 'row',
    gap: 8,
  },
  stage: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  texts: {
    marginHorizontal: 24,
    marginTop: 6,
  },
  title: {
    fontSize: 32,
    lineHeight: 36,
  },
  titleLying: {
    fontSize: 21,
    letterSpacing: -0.6,
    lineHeight: 23,
    textAlign: 'center',
  },
  tools: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
    marginHorizontal: 20,
  },
  toolsLying: {
    alignItems: 'center',
    flexDirection: 'column',
    gap: 8,
    marginBottom: 0,
    marginHorizontal: 0,
  },
});
