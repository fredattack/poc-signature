// Before the first try: what will happen, and why the camera is needed

import React from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '@/components/design/native';
import { useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton } from '@/components/design/Buttons';
import { Mascot } from '@/components/design/Mascot';
import { Sticker } from '@/components/design/Pieces';
import { Screen, useStage } from '@/components/design/Screen';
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
  const { top, bottom } = useStage();
  return (
    <View
      style={[styles.page, { paddingBottom: bottom, paddingTop: top + 38 }]}
    >
      <View style={styles.circle}>
        <Mascot size={300} />
        <Sticker style={styles.sticker}>{t('training.sticker')}</Sticker>
      </View>
      <View style={styles.texts}>
        <Text style={[text.title, styles.title]} accessibilityRole="header">
          {t('training.title')}
        </Text>
        <Text style={[text.body, styles.body]}>{t('training.text')}</Text>
        <View style={styles.camera}>
          <Icon name="camera" size={26} weight="bold" color={palette.ink} />
          <Text style={styles.cameraText}>{t('training.camera')}</Text>
        </View>
      </View>
      <PillButton
        title={t('training.next')}
        onPress={() =>
          router.push({ pathname: '/selfie', params: { mode: 'trial' } })
        }
      />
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
    height: 320,
    justifyContent: 'center',
    width: 320,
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
});
