// The wallpaper is in Photos: only the phone itself can set it

import React from 'react';
import { Linking, Platform, StyleSheet } from 'react-native';
import { Text, View } from '@/components/design/native';
import { useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton } from '@/components/design/Buttons';
import { Mascot } from '@/components/design/Mascot';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { OutlinedCard } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { t } from '@/i18n';

const PHOTOS_URL =
  Platform.OS === 'ios'
    ? 'photos-redirect://'
    : 'content://media/internal/images/media';

export default function WallpaperReadyScreen() {
  return (
    <Screen background="yellow" center={0.45}>
      <Ready />
    </Screen>
  );
}

const Ready = () => {
  const router = useRouter();
  const { width, top, bottom, isLying, pictureWidth, room } = useStage();
  const { show, notice } = useNotice();
  const steps = [
    t('wallpaper.step1'),
    t(Platform.OS === 'ios' ? 'wallpaper.step2' : 'wallpaper.step2Android'),
    t('wallpaper.step3'),
  ];
  const title = (
    <OutlinedText
      width={isLying ? pictureWidth : width - 48}
      size={44}
      lines={[t('wallpaper.ready1'), t('wallpaper.ready2')]}
    />
  );
  const actions = (
    <>
      <OutlinedCard style={styles.card}>
        {steps.map((step, index) => (
          <View key={step} style={styles.step}>
            <View style={styles.number}>
              <Text style={styles.numberText}>{index + 1}</Text>
            </View>
            <Text style={[text.body, styles.stepText]}>{step}</Text>
          </View>
        ))}
      </OutlinedCard>
      <PillButton
        title={t('wallpaper.openPhotos')}
        onPress={() => {
          Linking.openURL(PHOTOS_URL).catch(() => show(t('wallpaper.step1')));
        }}
      />
      <PillButton
        title={t('wallpaper.done')}
        onPress={() => router.back()}
        variant="white"
      />
    </>
  );
  if (isLying) {
    return (
      <>
        <SideBySide
          picture={
            <>
              {title}
              <Mascot size={Math.min(260, room - 110)} />
            </>
          }
        >
          {actions}
        </SideBySide>
        {notice}
      </>
    );
  }
  return (
    <View
      style={[styles.page, { paddingBottom: bottom, paddingTop: top + 14 }]}
    >
      {title}
      <View style={styles.middle}>
        <Mascot size={210} />
      </View>
      {actions}
      {notice}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    gap: 14,
    marginBottom: 8,
  },
  middle: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  number: {
    alignItems: 'center',
    backgroundColor: palette.rose,
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  numberText: {
    color: palette.blanc,
    fontFamily: fonts.displayBlack,
    fontSize: 18,
  },
  page: {
    flex: 1,
    gap: 12,
    paddingHorizontal: 24,
  },
  step: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  stepText: {
    color: palette.ink,
    flex: 1,
  },
});
