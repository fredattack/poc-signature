// signIdol+: move the signature, change its size and its ink, and frame the
// photo again. The original stays as it was signed.

import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
} from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import type {
  CanvasSize,
  Placement,
  Signature,
  SignatureEdit,
} from '@signature/shared/types';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, RoundButton } from '@/components/design/Buttons';
import { Dialog } from '@/components/design/Dialog';
import { Text, useUnit, View } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { Segments, TopBar } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import {
  AutographLayers,
  type Places,
} from '@/components/signature/AutographLayers';
import { Inks } from '@/components/signature/Inks';
import { useHaptics } from '@/hooks/useHaptics';
import { t } from '@/i18n';
import {
  frameOf,
  inkedPaths,
  isSameEdit,
  keepPhotoFull,
  keepStrokesInside,
  originalEdit,
  strokesCenter,
  turnPhoto,
} from '@/lib/edit';
import { useBackButton } from '@/lib/navigation';
import { fitInside } from '@/lib/strokes';
import { renderSignature } from '@/services/export/signature-image';
import { fileSystem } from '@/services/storage/file-system';
import { usePlusStore } from '@/store/plus-store';
import { useSignaturesStore } from '@/store/signatures-store';

type Layer = 'strokes' | 'photo';

/** One press on the buttons. */
const STEP = 1.15;
const BORDER = 5;

export default function SignatureEditScreen() {
  const { signatureId } = useLocalSearchParams<{ signatureId: string }>();
  const isPlus = usePlusStore((state) => state.isPlus);
  const signature = useSignaturesStore((state) =>
    state.signatures.find(({ id }) => id === signatureId)
  );
  if (!isPlus || !signature?.canvasSize) {
    return (
      <Redirect
        href={{ pathname: '/signature-detail', params: { signatureId } }}
      />
    );
  }
  return (
    <Screen background={palette.eau}>
      <Editor signature={signature} canvasSize={signature.canvasSize} />
    </Screen>
  );
}

const Editor = ({
  signature,
  canvasSize,
}: {
  signature: Signature;
  canvasSize: CanvasSize;
}) => {
  const router = useRouter();
  const unit = useUnit();
  const haptics = useHaptics();
  const { bottom, isLying, pictureWidth, room } = useStage();
  const { show, notice } = useNotice();
  const updateSignature = useSignaturesStore((state) => state.updateSignature);

  const original = originalEdit(signature);
  const [start] = useState(signature.edit ?? original);
  const [layer, setLayer] = useState<Layer>('strokes');
  const [color, setColor] = useState(start.color);
  const [turns, setTurns] = useState(start.turns);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const places = useSharedValue<Places>({
    strokes: start.strokes,
    photo: start.photo,
  });

  const current = useCallback(
    (): SignatureEdit => ({ ...places.value, color, turns }),
    [color, places, turns]
  );
  const look = { ...start, color, turns };
  const frame = frameOf(canvasSize, look);
  const paths = useMemo(
    () => inkedPaths({ paths: signature.paths, edit: { ...start, color } }),
    [color, signature.paths, start]
  );
  const center = useMemo(
    () => strokesCenter(signature.paths),
    [signature.paths]
  );

  const size = fitInside(frame, {
    width: pictureWidth - (isLying ? 2 * BORDER : 72),
    height: isLying ? room - 2 * BORDER : room - 330,
  });
  const scale = (size.width * unit) / frame.width;

  // On the UI thread, so that the picture follows the fingers
  const place = (change: (from: Placement) => Placement) => {
    'worklet';
    const { strokes, photo } = places.value;
    places.value =
      layer === 'strokes'
        ? {
            photo,
            strokes: keepStrokesInside(
              change(strokes),
              center,
              canvasSize,
              frame
            ),
          }
        : { strokes, photo: keepPhotoFull(change(photo), frame) };
  };
  const pan = usePanGesture({
    minDistance: 2,
    averageTouches: true,
    onUpdate: ({ changeX, changeY }) => {
      'worklet';
      place((from) => ({
        ...from,
        x: from.x + changeX / scale,
        y: from.y + changeY / scale,
      }));
    },
  });
  const pinch = usePinchGesture({
    onUpdate: ({ scaleChange }) => {
      'worklet';
      place((from) => ({ ...from, scale: from.scale * scaleChange }));
    },
  });
  const gesture = useSimultaneousGestures(pan, pinch);

  const resize = (factor: number) => {
    haptics.triggerLight();
    place((from) => ({ ...from, scale: from.scale * factor }));
  };

  const turn = () => {
    haptics.triggerLight();
    const next = (turns + 1) % 4;
    const nextFrame = frameOf(canvasSize, { ...look, turns: next });
    places.value = {
      photo: keepPhotoFull(turnPhoto(places.value.photo), nextFrame),
      strokes: keepStrokesInside(
        places.value.strokes,
        center,
        canvasSize,
        nextFrame
      ),
    };
    setTurns(next);
  };

  const reset = () => {
    haptics.triggerMedium();
    places.value = { strokes: original.strokes, photo: original.photo };
    setColor(original.color);
    setTurns(original.turns);
  };

  const leave = useCallback(() => {
    if (isSaving) {
      return;
    }
    if (isSameEdit(current(), start)) {
      router.back();
    } else {
      setIsLeaving(true);
    }
  }, [current, isSaving, router, start]);
  useBackButton(leave);

  const save = async () => {
    const next = current();
    if (isSameEdit(next, start)) {
      router.back();
      return;
    }
    setIsSaving(true);
    try {
      const edit = isSameEdit(next, original) ? undefined : next;
      const image = await renderSignature({ ...signature, edit }, 'signed');
      await updateSignature(signature.id, {
        edit,
        signatureImagePath: await fileSystem.saveSignatureFile(
          image,
          signature.id
        ),
      });
      await fileSystem.deleteFile(signature.signatureImagePath);
      router.back();
    } catch (error) {
      console.error('Signature edit error:', error);
      show(t('detail.editFailed'));
      setIsSaving(false);
    }
  };

  const close = (
    <RoundButton icon="x" label={t('common.close')} onPress={leave} />
  );
  const head = (
    <>
      <Text
        style={[styles.title, isLying && styles.titleLying]}
        accessibilityRole="header"
        numberOfLines={1}
      >
        {t('edit.title')}
      </Text>
      <RoundButton icon="undo" label={t('edit.reset')} onPress={reset} />
    </>
  );
  const picture = (
    <View style={styles.middle}>
      <View
        style={[
          styles.frame,
          {
            backgroundColor: signature.backgroundColor ?? palette.blanc,
            height: size.height + 2 * BORDER,
            width: size.width + 2 * BORDER,
          },
        ]}
      >
        <AutographLayers
          canvasSize={canvasSize}
          paths={paths}
          photoUri={signature.photoPath}
          edit={look}
          places={places}
          width={size.width}
        />
        <GestureDetector gesture={gesture}>
          <View
            style={StyleSheet.absoluteFill}
            collapsable={false}
            accessible
            accessibilityLabel={t('edit.canvas')}
          />
        </GestureDetector>
      </View>
    </View>
  );
  const isPhoto = layer === 'photo';
  const tools = (
    <View
      style={[
        styles.tools,
        isLying ? styles.toolsLying : { paddingBottom: bottom },
      ]}
    >
      {isLying && <View style={styles.head}>{head}</View>}
      {signature.photoPath && (
        <Segments<Layer>
          background={isLying ? palette.sauge100 : undefined}
          options={[
            { value: 'strokes', label: t('edit.strokes') },
            { value: 'photo', label: t('edit.photo') },
          ]}
          value={layer}
          onChange={setLayer}
        />
      )}
      <Text style={[text.body, !isLying && styles.hint]}>
        {t(isPhoto ? 'edit.photoHint' : 'edit.strokesHint')}
      </Text>
      <View style={styles.row}>
        {isPhoto ? (
          <PillButton
            title={t('edit.turn')}
            icon="turn"
            variant="small"
            onPress={turn}
          />
        ) : (
          <Inks value={color} onChange={setColor} />
        )}
        <View style={styles.pair}>
          <RoundButton
            icon="minus"
            label={t(isPhoto ? 'edit.zoomOut' : 'edit.smaller')}
            background={palette.blanc}
            onPress={() => resize(1 / STEP)}
          />
          <RoundButton
            icon="plus"
            label={t(isPhoto ? 'edit.zoomIn' : 'edit.larger')}
            background={palette.blanc}
            onPress={() => resize(STEP)}
          />
        </View>
      </View>
      <PillButton
        title={t('edit.save')}
        onPress={() => void save()}
        loading={isSaving}
      />
    </View>
  );

  return (
    <>
      {isLying ? (
        <SideBySide corner={close} picture={picture} sheet={palette.creme}>
          {tools}
        </SideBySide>
      ) : (
        <View style={styles.page}>
          <TopBar>
            {close}
            {head}
          </TopBar>
          {picture}
          {tools}
        </View>
      )}
      {notice}
      <Dialog
        isOpen={isLeaving}
        title={t('edit.leaveTitle')}
        message={t('edit.leaveText')}
        keep={t('edit.stay')}
        onKeep={() => setIsLeaving(false)}
        leave={t('edit.leave')}
        onLeave={() => {
          setIsLeaving(false);
          router.back();
        }}
        onClose={() => setIsLeaving(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  frame: {
    borderColor: palette.blanc,
    borderRadius: 8,
    borderWidth: BORDER,
    boxShadow: '0 14px 26px rgba(30, 34, 15, 0.36)',
    overflow: 'hidden',
  },
  head: {
    alignItems: 'center',
    flexDirection: 'row',
    marginRight: -12,
  },
  hint: {
    textAlign: 'center',
  },
  middle: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  page: {
    flex: 1,
  },
  pair: {
    flexDirection: 'row',
    gap: 8,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 48,
  },
  title: {
    color: palette.ink,
    flex: 1,
    fontFamily: fonts.displayBlack,
    fontSize: 26,
    letterSpacing: -0.8,
    textAlign: 'center',
  },
  titleLying: {
    fontSize: 30,
    textAlign: 'left',
  },
  tools: {
    gap: 14,
    paddingHorizontal: 24,
  },
  toolsLying: {
    paddingHorizontal: 0,
  },
});
