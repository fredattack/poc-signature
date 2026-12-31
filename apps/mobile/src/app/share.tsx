// Show it to the others: one autograph, or the whole wall, as a story

import React, { useCallback, useRef, useState } from 'react';
import { PixelRatio, StyleSheet, type ViewInstance } from 'react-native';
import { Pressable, Unit, useUnit, View } from '@/components/design/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { captureRef } from 'react-native-view-shot';
import { palette } from '@signature/ui/theme';
import { Backdrop } from '@/components/design/Backdrop';
import { PillButton, TextLink } from '@/components/design/Buttons';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import {
  STORY_BACKGROUNDS,
  STORY_RATIO,
  StoryImage,
} from '@/components/share/StoryImage';
import { useImageExport } from '@/hooks/useImageExport';
import { t } from '@/i18n';
import { isWallFull } from '@/lib/free-version';
import { useBackButton, useGoTo } from '@/lib/navigation';
import { isCloudAvailable } from '@/services/cloud/api';
import { useAccountStore } from '@/store/account-store';
import { useFreeStore } from '@/store/free-store';
import { useActiveSignatures } from '@/store/signatures-store';

/** Width of the real image, in points: always 1080 pixels. */
const IMAGE_WIDTH = 1080 / PixelRatio.get();
const PREVIEW_WIDTH = 220;

export default function ShareScreen() {
  return (
    <Screen background="night">
      <Share />
    </Screen>
  );
}

const Share = () => {
  const router = useRouter();
  const goTo = useGoTo();
  const { width, top, bottom, isLying, textWidth, pictureWidth, room } =
    useStage();
  const { signatureId, origin } = useLocalSearchParams<{
    signatureId?: string;
    origin?: string;
  }>();
  const signatures = useActiveSignatures();
  const isWall = signatureId === undefined;
  const shown = isWall
    ? signatures.slice(0, 4)
    : signatures.filter(({ id }) => id === signatureId);

  const image = useRef<ViewInstance | null>(null);
  const [background, setBackground] = useState(STORY_BACKGROUNDS[0] ?? 'pink');
  const { show, notice } = useNotice();
  const { task, share, save, photosDialog } = useImageExport(show);

  const makeStory = () => captureRef(image, { format: 'jpg', quality: 0.95 });

  const leave = useCallback(() => {
    if (origin) {
      router.back();
    } else if (isCloudAvailable && !useAccountStore.getState().account) {
      router.replace({
        pathname: '/account',
        params: { next: 'gallery', reason: 'save' },
      });
    } else if (isWallFull() && !useFreeStore.getState().isPlusOffered) {
      router.replace({ pathname: '/plus', params: { reason: 'full' } });
    } else {
      goTo('gallery');
    }
  }, [goTo, origin, router]);
  useBackButton(leave);

  const isBusy = task !== null;
  const previewWidth = isLying
    ? Math.min(pictureWidth, (room - 8) / STORY_RATIO)
    : PREVIEW_WIDTH;
  const scale = (previewWidth * useUnit()) / IMAGE_WIDTH;
  const title = (
    <OutlinedText
      width={isLying ? textWidth : width}
      size={42}
      align={isLying ? 'left' : 'center'}
      lines={[t(isWall ? 'share.wallTitle' : 'share.title')]}
    />
  );
  const preview = (
    <View
      style={[
        styles.frame,
        { height: previewWidth * STORY_RATIO, width: previewWidth },
      ]}
    >
      {/* Full size and only shown smaller, to export it at full size */}
      <Unit value={1}>
        <View style={[styles.scaled, { transform: [{ scale }] }]}>
          <View ref={image} collapsable={false} style={styles.image}>
            <StoryImage
              signatures={shown}
              isWall={isWall}
              background={background}
              width={IMAGE_WIDTH}
            />
          </View>
        </View>
      </Unit>
    </View>
  );
  const backgrounds = (
    <View style={styles.backgrounds} accessibilityRole="radiogroup">
      {STORY_BACKGROUNDS.map((name, index) => (
        <Pressable
          key={name}
          onPress={() => setBackground(name)}
          style={styles.target}
          accessibilityRole="radio"
          accessibilityState={{ checked: name === background }}
          accessibilityLabel={t('share.background', { number: index + 1 })}
        >
          <View
            style={[styles.ring, name === background && styles.ringSelected]}
          >
            <View style={styles.dot}>
              <Backdrop name={name} center={0.5} width={32} height={32} />
            </View>
          </View>
        </Pressable>
      ))}
    </View>
  );
  const buttons = (
    <View style={[styles.buttons, isLying && styles.buttonsLying]}>
      <PillButton
        title={t('share.story')}
        onPress={() => void share(makeStory)}
        icon="instagram-logo"
        disabled={isBusy}
        loading={task === 'share'}
      />
      <View style={styles.pair}>
        <PillButton
          title={t('share.send')}
          onPress={() =>
            void share(() => {
              const [first] = shown;
              return isWall || !first
                ? makeStory()
                : Promise.resolve(first.signatureImagePath);
            })
          }
          variant="small"
          icon="send"
          disabled={isBusy}
          style={styles.half}
        />
        <PillButton
          title={t('share.save')}
          onPress={() => void save(makeStory)}
          variant="small"
          icon="download"
          disabled={isBusy}
          style={styles.half}
        />
      </View>
      <TextLink
        title={t(origin ? 'common.back' : 'common.later')}
        onPress={leave}
        color={palette.blanc}
      />
    </View>
  );
  if (isLying) {
    return (
      <>
        <SideBySide picture={preview}>
          {title}
          {backgrounds}
          {buttons}
        </SideBySide>
        {notice}
        {photosDialog}
      </>
    );
  }
  return (
    <View
      style={[styles.page, { paddingBottom: bottom - 14, paddingTop: top }]}
    >
      {title}
      <View style={styles.middle}>
        {preview}
        {backgrounds}
      </View>
      {buttons}
      {notice}
      {photosDialog}
    </View>
  );
};

const styles = StyleSheet.create({
  backgrounds: {
    flexDirection: 'row',
    gap: 4,
  },
  buttons: {
    gap: 12,
    paddingHorizontal: 24,
  },
  buttonsLying: {
    paddingHorizontal: 0,
  },
  dot: {
    borderRadius: 999,
    height: 32,
    overflow: 'hidden',
    width: 32,
  },
  frame: {
    borderColor: palette.blanc,
    borderRadius: 24,
    borderWidth: 4,
    boxSizing: 'content-box',
    overflow: 'hidden',
  },
  half: {
    flex: 1,
  },
  image: {
    height: IMAGE_WIDTH * STORY_RATIO,
    width: IMAGE_WIDTH,
  },
  middle: {
    alignItems: 'center',
    flex: 1,
    gap: 8,
    justifyContent: 'center',
  },
  page: {
    flex: 1,
  },
  pair: {
    flexDirection: 'row',
    gap: 10,
  },
  ring: {
    borderColor: palette.blanc,
    borderRadius: 999,
    borderWidth: 3,
  },
  ringSelected: {
    borderColor: palette.jaune,
    borderWidth: 5,
  },
  scaled: {
    transformOrigin: 'top left',
  },
  target: {
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
});
