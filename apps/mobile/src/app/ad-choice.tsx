// Which ads: asked once before the first one, then found in the settings.
// Both answers look the same, and leaving means the ads that know nothing.

import React, { useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { palette } from '@signature/ui/theme';
import { PillButton, RoundButton } from '@/components/design/Buttons';
import { Mascot } from '@/components/design/Mascot';
import { Text, View } from '@/components/design/native';
import { TopBar } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { HAS_FREE_VERSION } from '@/constants/app';
import { t } from '@/i18n';
import { useBackButton } from '@/lib/navigation';
import { type AdChoice, useFreeStore } from '@/store/free-store';

export default function AdChoiceScreen() {
  if (!HAS_FREE_VERSION) {
    return <Redirect href="/" />;
  }
  return (
    <Screen background={palette.eau}>
      <Question />
    </Screen>
  );
}

const Question = () => {
  const router = useRouter();
  const { bottom, isLying, pictureWidth, room } = useStage();
  const { adChoice, chooseAds } = useFreeStore();

  const answer = useCallback(
    (choice: AdChoice) => {
      chooseAds(choice);
      router.back();
    },
    [chooseAds, router]
  );
  const leave = useCallback(
    () => answer(adChoice ?? 'plain'),
    [adChoice, answer]
  );
  useBackButton(leave);

  const exit = (
    <RoundButton icon="x" label={t('common.close')} onPress={leave} />
  );
  const texts = (
    <View style={styles.texts}>
      <Text style={text.title} accessibilityRole="header">
        {t('ads.title')}
      </Text>
      <Text style={[text.body, styles.ink]}>{t('ads.text')}</Text>
      <Text style={[text.body, styles.ink]}>{t('ads.private')}</Text>
    </View>
  );
  const answers = (
    <View style={[styles.answers, isLying && styles.near]}>
      {(['personal', 'plain'] as const).map((choice) => (
        <PillButton
          key={choice}
          title={t(`ads.${choice}`)}
          variant="white"
          icon={adChoice === choice ? 'check' : undefined}
          onPress={() => answer(choice)}
          style={isLying && styles.low}
        />
      ))}
      <Text style={[text.body, styles.later]}>{t('ads.later')}</Text>
    </View>
  );
  if (isLying) {
    return (
      <SideBySide
        corner={exit}
        picture={<Mascot size={Math.min(260, room - 30, pictureWidth)} />}
      >
        {texts}
        {answers}
      </SideBySide>
    );
  }
  return (
    <>
      <TopBar>
        <View />
        {exit}
      </TopBar>
      <View style={[styles.page, { paddingBottom: bottom }]}>
        <View style={styles.middle}>
          <Mascot size={230} />
        </View>
        {texts}
        {answers}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  answers: {
    gap: 12,
    marginTop: 22,
  },
  ink: {
    color: palette.ink,
  },
  later: {
    textAlign: 'center',
  },
  low: {
    minHeight: 48,
    paddingVertical: 5,
  },
  middle: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  near: {
    gap: 8,
    marginTop: 12,
  },
  page: {
    flex: 1,
    paddingHorizontal: 24,
  },
  texts: {
    gap: 12,
  },
});
