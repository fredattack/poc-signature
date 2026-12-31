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
import { Icon, type IconName } from '@/components/ui/Icon';
import {
  FREE_AUTOGRAPHS,
  HAS_FREE_VERSION,
  HAS_PLUS_TRIAL,
} from '@/constants/app';
import { t, type TranslationKey } from '@/i18n';
import { type Start, useBackButton, useGoOn } from '@/lib/navigation';
import { useFansStore } from '@/store/fans-store';
import { useFreeStore } from '@/store/free-store';
import { usePlusStore } from '@/store/plus-store';

/** The wall just got full, a fourth autograph, no more ads, or a challenge. */
type Reason = 'full' | 'limit' | 'ads' | 'challenges';

interface Gain {
  icon: IconName;
  key: TranslationKey;
}

const GAINS: Gain[] = [
  { icon: 'images', key: 'offer.wall' },
  { icon: 'sparkle', key: 'offer.retouch' },
  { icon: 'check-circle', key: 'offer.noAds' },
];

/** Only named once the Fans tab is open. */
const CHALLENGES: Gain = { icon: 'ticket', key: 'offer.challenges' };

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
  const hasFans = useFansStore((state) => state.isOpen);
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
    if (!HAS_PLUS_TRIAL) {
      show(t('plus.soon'));
      return;
    }
    usePlusStore.getState().setTrial(true);
    if (next) {
      goOn(next);
    } else {
      leave();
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
      {(hasFans ? [...GAINS, CHALLENGES] : GAINS).map(({ icon, key }) => (
        <View key={key} style={styles.gain}>
          <Icon name={icon} size={26} weight="bold" color={palette.rose} />
          <Text style={styles.gainText}>{t(key)}</Text>
        </View>
      ))}
      <PillButton
        title={t(HAS_PLUS_TRIAL ? 'plus.try' : 'offer.take')}
        onPress={take}
        style={styles.take}
      />
      {HAS_PLUS_TRIAL && (
        <Text style={styles.trial}>{t('plus.trialText')}</Text>
      )}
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
  gain: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  gainText: {
    color: palette.ink,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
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
  trial: {
    color: palette.mousse,
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
});
