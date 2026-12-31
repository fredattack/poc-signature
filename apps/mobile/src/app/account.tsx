// The account: why it is worth it, then create it, open it, or find it back

import React, { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';
import { KeyboardAvoidingView, Text, View } from '@/components/design/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { AccountForm } from '@/components/account/AccountForm';
import { PillButton, RoundButton, TextLink } from '@/components/design/Buttons';
import { Mascot } from '@/components/design/Mascot';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { OutlinedCard, TopBar } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { SOCIAL_LOGINS, type SocialLogin } from '@/constants/app';
import { t, tCount } from '@/i18n';
import { daysLeft } from '@/lib/guest';
import { accountErrorKey } from '@/lib/account-errors';
import { type Next, useBackButton, useGoOn } from '@/lib/navigation';
import { ApiError } from '@/services/cloud/api';
import { askGoogle } from '@/services/cloud/google';
import { askTiktok } from '@/services/cloud/tiktok';
import { useAccountStore } from '@/store/account-store';
import { useOnboardingStore } from '@/store/onboarding-store';
import { useActiveSignatures } from '@/store/signatures-store';

/** Why the account is offered: after the first try, or for a real selfie. */
type Reason = 'offer' | 'save' | 'limit';
export type AccountStep = 'choice' | 'mail' | 'forgotten' | 'code';

export default function AccountScreen() {
  return (
    <Screen background="pink" center={0.35}>
      <Account />
    </Screen>
  );
}

const Account = () => {
  const router = useRouter();
  const { isLying } = useStage();
  const goOn = useGoOn();
  const {
    mode,
    next = 'home',
    reason = 'offer',
  } = useLocalSearchParams<{ mode?: string; next?: Next; reason?: Reason }>();
  const [isNew, setIsNew] = useState(mode !== 'login');
  const [step, setStep] = useState<AccountStep>('choice');

  const later = useCallback(() => {
    useOnboardingStore.getState().markAccountOffered();
    goOn(next === 'star' || next === 'blank' ? 'home' : next);
  }, [goOn, next]);

  const back = useCallback(() => {
    if (step === 'choice') {
      if (mode === 'login' && router.canGoBack()) {
        router.back();
      } else {
        later();
      }
    } else {
      setStep(step === 'mail' ? 'choice' : 'mail');
    }
  }, [later, mode, router, step]);
  useBackButton(back);

  const finish = () => {
    useOnboardingStore.getState().markAccountOffered();
    goOn(next);
  };

  const exit =
    step === 'choice' && mode !== 'login' ? (
      isLying ? (
        <RoundButton icon="x" label={t('common.later')} onPress={later} />
      ) : (
        <TextLink title={t('common.later')} onPress={later} />
      )
    ) : (
      <RoundButton
        icon="chevron-left"
        label={t('common.back')}
        onPress={back}
      />
    );

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      {!isLying && (
        <TopBar>
          {step === 'choice' && mode !== 'login' && <View />}
          {exit}
        </TopBar>
      )}
      {step === 'choice' ? (
        <Choice
          exit={exit}
          isNew={isNew}
          reason={reason}
          isBlank={next === 'blank'}
          onSwitch={() => setIsNew(!isNew)}
          onMail={() => setStep('mail')}
          onDone={finish}
        />
      ) : (
        <AccountForm
          exit={exit}
          step={step}
          isNew={isNew}
          onStep={setStep}
          onDone={finish}
        />
      )}
    </KeyboardAvoidingView>
  );
};

/** Title and text for each reason. */
const usePitch = (isNew: boolean, reason: Reason, isBlank: boolean) => {
  const [first] = useActiveSignatures();
  if (!isNew) {
    return { lines: [t('account.back')], text: t('account.backText') };
  }
  if (reason === 'limit') {
    return {
      lines: [
        t('account.limit1'),
        { text: t('account.limit2'), color: palette.jaune },
      ],
      text: t(isBlank ? 'account.limitBlankText' : 'account.limitText'),
    };
  }
  if (reason === 'save' && first?.keepUntil) {
    return {
      lines: [
        t('account.save1'),
        { text: t('account.save2'), color: palette.jaune },
      ],
      text: tCount('account.saveText', daysLeft(first.keepUntil, new Date())),
    };
  }
  return {
    lines: [
      t('account.offer1'),
      { text: t('account.offer2'), color: palette.jaune },
    ],
    text: t('account.offerText'),
  };
};

const LOGOS = {
  google: 'google-logo',
  apple: 'apple-logo',
  tiktok: 'tiktok-logo',
} as const;

const Choice = ({
  exit,
  isNew,
  reason,
  isBlank,
  onSwitch,
  onMail,
  onDone,
}: {
  exit: React.ReactNode;
  isNew: boolean;
  reason: Reason;
  isBlank: boolean;
  onSwitch: () => void;
  onMail: () => void;
  onDone: () => void;
}) => {
  const { width, bottom, isLying, pictureWidth, room } = useStage();
  const { show, notice } = useNotice();
  const pitch = usePitch(isNew, reason, isBlank);
  const [opening, setOpening] = useState<SocialLogin | null>(null);

  const open = async (name: SocialLogin) => {
    if (name === 'apple') {
      show(t('account.socialSoon'));
      return;
    }
    setOpening(name);
    try {
      const { loginWithGoogle, loginWithTiktok } = useAccountStore.getState();
      if (name === 'google') {
        const identityToken = await askGoogle();
        if (!identityToken) {
          return;
        }
        await loginWithGoogle(identityToken);
      } else {
        const answer = await askTiktok();
        if (!answer) {
          return;
        }
        await loginWithTiktok(answer);
      }
      onDone();
    } catch (error) {
      if (!(error instanceof ApiError)) {
        console.warn(`Sign-in with ${name}:`, error);
      }
      show(t(accountErrorKey(error, `account.${name}Refused`)));
    } finally {
      setOpening(null);
    }
  };

  const texts = (
    <>
      <OutlinedText
        width={isLying ? pictureWidth : width - 48}
        size={42}
        lines={pitch.lines}
      />
      <Text style={[styles.pitch, isLying && { maxWidth: pictureWidth - 20 }]}>
        {pitch.text}
      </Text>
    </>
  );
  const choices = (
    <>
      {SOCIAL_LOGINS.map((name) => (
        <PillButton
          key={name}
          title={t(`account.${name}`)}
          icon={LOGOS[name]}
          variant="white"
          onPress={() => void open(name)}
          loading={opening === name}
          disabled={opening !== null}
          style={isLying && styles.low}
        />
      ))}
      <TextLink title={t('account.useEmail')} onPress={onMail} />
      <View style={styles.line} />
      <TextLink
        title={t(isNew ? 'account.hasAccount' : 'account.register')}
        onPress={onSwitch}
      />
      {isNew && <Text style={styles.rules}>{t('account.rules')}</Text>}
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
          <View style={styles.choices}>{choices}</View>
        </SideBySide>
        {notice}
      </>
    );
  }
  return (
    <View style={[styles.choice, { paddingBottom: bottom - 8 }]}>
      {texts}
      <View style={styles.mascot}>
        <Mascot size={isNew ? 176 : 230} />
      </View>
      <OutlinedCard style={styles.card}>{choices}</OutlinedCard>
      {notice}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    gap: 8,
    paddingVertical: 16,
  },
  choice: {
    flex: 1,
    paddingHorizontal: 24,
  },
  choices: {
    gap: 8,
  },
  line: {
    backgroundColor: palette.sauge100,
    height: 2,
  },
  low: {
    minHeight: 50,
    paddingVertical: 6,
  },
  mascot: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
    marginBottom: -10,
  },
  page: {
    flex: 1,
  },
  pitch: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 24,
    marginTop: 4,
    textAlign: 'center',
  },
  rules: {
    color: palette.mousse,
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
});
