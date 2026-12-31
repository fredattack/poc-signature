// Before the first try: what will happen, and why the camera is needed

import React from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '@/components/design/native';
import { useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton } from '@/components/design/Buttons';
import { Mascot } from '@/components/design/Mascot';
import { Sticker } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { Icon } from '@/components/ui/Icon';
import { t } from '@/i18n';

export default function TrainingScreen() {
  return (
    <Screen background={palette.eau}>
      <Training />
    </Screen>
  );
}

const Training = () => {
  const router = useRouter();
  const { top, bottom, isLying, pictureWidth, room } = useStage();
  const picture = (size: number) => (
    <View style={[styles.circle, { height: size + 20, width: size + 20 }]}>
      <Mascot size={size} />
      <Sticker style={styles.sticker}>{t('training.sticker')}</Sticker>
    </View>
  );
  const texts = (
    <View style={styles.texts}>
      <Text
        style={[text.title, styles.title, isLying && styles.titleLying]}
        accessibilityRole="header"
      >
        {t('training.title')}
      </Text>
      <Text style={[text.body, styles.body]}>{t('training.text')}</Text>
      <View style={styles.camera}>
        <Icon name="camera" size={26} weight="bold" color={palette.ink} />
        <Text style={styles.cameraText}>{t('training.camera')}</Text>
      </View>
    </View>
  );
  const next = (
    <PillButton
      title={t('training.next')}
      onPress={() =>
        router.push({ pathname: '/selfie', params: { mode: 'trial' } })
      }
    />
  );
  if (isLying) {
    return (
      <SideBySide picture={picture(Math.min(320, room - 40, pictureWidth))}>
        {texts}
        {next}
      </SideBySide>
    );
  }
  return (
    <View
      style={[styles.page, { paddingBottom: bottom, paddingTop: top + 38 }]}
    >
      {picture(300)}
      {texts}
      {next}
    </View>
  );
};

const styles = StyleSheet.create({
  body: {
    color: palette.ink,
  },
  camera: {
    alignItems: 'center',
    backgroundColor: palette.creme,
    borderRadius: 18,
    flexDirection: 'row',
    gap: 12,
    padding: 14,
  },
  cameraText: {
    color: palette.ink,
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 21,
  },
  circle: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: palette.creme,
    borderRadius: 999,
    justifyContent: 'center',
  },
  page: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  sticker: {
    left: -11,
    position: 'absolute',
    top: -8,
  },
  texts: {
    gap: 14,
  },
  title: {
    fontSize: 36,
    lineHeight: 37,
  },
  titleLying: {
    fontSize: 32,
    lineHeight: 34,
  },
});
