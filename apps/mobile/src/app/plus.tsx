// signIdol+: what it adds, and always a way to say later

import React, { useCallback, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, RoundButton, TextLink } from '@/components/design/Buttons';
import { Mascot } from '@/components/design/Mascot';
import { Text, View } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { OutlinedCard, TopBar } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { PlusGains } from '@/components/plus/PlusGains';
import { FREE_AUTOGRAPHS, HAS_CODES, HAS_FREE_VERSION } from '@/constants/app';
import { t } from '@/i18n';
import { type Start, useBackButton, useGoOn } from '@/lib/navigation';
import { useFreeStore } from '@/store/free-store';

/** The wall just got full, a fourth autograph, no more ads, or a challenge. */
type Reason = 'full' | 'limit' | 'ads' | 'challenges';

export default function PlusScreen() {
  // A link must not open what is not for sale yet
  if (!HAS_FREE_VERSION) {
    return <Redirect href="/" />;
  }
  return (
    <Screen background="pink" center={0.35}>
      <Offer />
    </Screen>
  );
}

const Offer = () => {
  const router = useRouter();
  const goOn = useGoOn();
  const { width, bottom, isLying, pictureWidth, room } = useStage();
  const { show, notice } = useNotice();
  const { reason = 'ads', next } = useLocalSearchParams<{
    reason?: Reason;
    next?: Start;
  }>();

  useEffect(() => {
    if (reason === 'full') {
      useFreeStore.getState().markPlusOffered();
    }
  }, [reason]);

  const leave = useCallback(() => {
    if (reason === 'full') {
      goOn('gallery');
    } else if (router.canGoBack()) {
      router.back();
    } else {
      goOn('home');
    }
  }, [goOn, reason, router]);
  useBackButton(leave);

  const take = () => {
    if (HAS_CODES) {
      router.replace({ pathname: '/code', params: { next } });
    } else {
      show(t('plus.soon'));
    }
  };

  const exit = isLying ? (
    <RoundButton icon="x" label={t('common.later')} onPress={leave} />
  ) : (
    <TextLink title={t('common.later')} onPress={leave} />
  );
  const texts = (
    <>
      <OutlinedText
        width={isLying ? pictureWidth : width - 48}
        size={42}
        lines={[
          t(`offer.${reason}1`),
          { text: t(`offer.${reason}2`), color: palette.jaune },
        ]}
      />
      <Text style={[styles.pitch, isLying && { maxWidth: pictureWidth - 20 }]}>
        {t(`offer.${reason}Text`, { count: FREE_AUTOGRAPHS })}
      </Text>
    </>
  );
  const offer = (
    <>
      <PlusGains />
      <PillButton
        title={t(HAS_CODES ? 'code.title' : 'offer.take')}
        onPress={take}
        style={styles.take}
      />
      {isLying && <TextLink title={t('common.later')} onPress={leave} />}
    </>
  );
  if (isLying) {
    return (
      <>
        <SideBySide
          corner={exit}
          sheet={palette.blanc}
          picture={
            <>
              {texts}
              <Mascot size={Math.min(200, room - 170)} />
            </>
          }
        >
          {offer}
        </SideBySide>
        {notice}
      </>
    );
  }
  return (
    <>
      <TopBar>
        <View />
        {exit}
      </TopBar>
      <View style={[styles.page, { paddingBottom: bottom - 8 }]}>
        {texts}
        <View style={styles.mascot}>
          <Mascot size={210} />
        </View>
        <OutlinedCard style={styles.card}>{offer}</OutlinedCard>
        {notice}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    gap: 14,
  },
  mascot: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
    marginBottom: -10,
  },
  page: {
    flex: 1,
    paddingHorizontal: 24,
  },
  pitch: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 24,
    marginTop: 4,
    textAlign: 'center',
  },
  take: {
    marginTop: 4,
  },
});
