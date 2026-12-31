// May the ad use the data of the phone? Asked once, then in the settings.
// Both answers look the same, and leaving the question means no.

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
import { useFreeStore } from '@/store/free-store';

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
  const { bottom, isLying, pictureWidth } = useStage();
  const { isAdAllowed, allowAd } = useFreeStore();

  const answer = useCallback(
    (isAllowed: boolean) => {
      allowAd(isAllowed);
      router.back();
    },
    [allowAd, router]
  );
  const leave = useCallback(
    () => answer(isAdAllowed ?? false),
    [answer, isAdAllowed]
  );
  useBackButton(leave);

  const exit = (
    <RoundButton icon="x" label={t('common.close')} onPress={leave} />
  );
  const texts = (
    <View style={[styles.texts, isLying && { width: pictureWidth - 24 }]}>
      <Text style={text.title} accessibilityRole="header">
        {t('ads.title')}
      </Text>
      <Text style={[text.body, styles.ink]}>{t('ads.text')}</Text>
      <Text style={[text.body, styles.ink]}>{t('ads.private')}</Text>
    </View>
  );
  const answers = (
    <View style={styles.answers}>
      {[true, false].map((isAllowed) => (
        <PillButton
          key={String(isAllowed)}
          title={t(isAllowed ? 'ads.accept' : 'ads.refuse')}
          variant="white"
          icon={isAdAllowed === isAllowed ? 'check' : undefined}
          onPress={() => answer(isAllowed)}
        />
      ))}
      <Text style={[text.body, styles.later]}>{t('ads.later')}</Text>
    </View>
  );
  if (isLying) {
    return (
      <SideBySide corner={exit} picture={texts}>
        <View style={styles.star}>
          <Mascot size={110} />
        </View>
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
          <Mascot size={190} />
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
  middle: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  page: {
    flex: 1,
    paddingHorizontal: 24,
  },
  star: {
    alignItems: 'center',
    marginBottom: -16,
  },
  texts: {
    gap: 12,
  },
});
