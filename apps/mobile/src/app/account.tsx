// The account: one screen to create it or open it, then the password

import React, { useCallback, useRef, useState } from 'react';
import { type ScrollViewInstance, StyleSheet } from 'react-native';
import {
  KEYBOARD_LIFT,
  KeyboardAvoidingView,
  ScrollView,
  Text,
  View,
} from '@/components/design/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { AccountForm, type FormStep } from '@/components/account/AccountForm';
import { EmailStart } from '@/components/account/EmailStart';
import { SocialButtons } from '@/components/account/SocialButtons';
import { PillButton, RoundButton } from '@/components/design/Buttons';
import { Mascot } from '@/components/design/Mascot';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { TopBar } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { SOCIAL_NAMES, type SocialLogin } from '@/constants/app';
import { t, tCount } from '@/i18n';
import { daysLeft } from '@/lib/guest';
import { accountErrorKey, isEmail, socialErrorKey } from '@/lib/account-errors';
import { type Next, useBackButton, useGoOn } from '@/lib/navigation';
import { api, ApiError } from '@/services/cloud/api';
import { askInBrowser } from '@/services/cloud/browser-login';
import { askGoogle } from '@/services/cloud/google';
import { useAccountStore } from '@/store/account-store';
import { useOnboardingStore } from '@/store/onboarding-store';
import { useActiveSignatures } from '@/store/signatures-store';

/** Why the account is offered: after the first try, or for a real selfie. */
type Reason = 'offer' | 'save' | 'limit';

export default function AccountScreen() {
  return (
    <Screen background="yellow" center={0.26}>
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
  const isLogin = mode === 'login';
  const [step, setStep] = useState<'choice' | FormStep>('choice');
  const [email, setEmail] = useState('');
  /** Null when the server could not tell: the person then chooses. */
  const [isKnown, setIsKnown] = useState<boolean | null>(null);

  const later = useCallback(() => {
    useOnboardingStore.getState().markAccountOffered();
    goOn(next === 'star' || next === 'blank' ? 'home' : next);
  }, [goOn, next]);

  const back = useCallback(() => {
    if (step === 'choice') {
      if (isLogin && router.canGoBack()) {
        router.back();
      } else {
        later();
      }
    } else {
      setStep(step === 'password' ? 'choice' : 'password');
    }
  }, [isLogin, later, router, step]);
  useBackButton(back);

  const finish = () => {
    useOnboardingStore.getState().markAccountOffered();
    goOn(next);
  };

  const hasLater = step === 'choice' && !isLogin;
  const exit = !hasLater ? (
    <RoundButton icon="chevron-left" label={t('common.back')} onPress={back} />
  ) : isLying ? (
    <RoundButton icon="x" label={t('common.later')} onPress={later} />
  ) : (
    <PillButton title={t('common.later')} variant="small" onPress={later} />
  );

  return (
    <KeyboardAvoidingView behavior={KEYBOARD_LIFT} style={styles.page}>
      {!isLying && (
        <TopBar>
          {hasLater && <View />}
          {exit}
        </TopBar>
      )}
      {step === 'choice' ? (
        <Choice
          exit={exit}
          isLogin={isLogin}
          reason={reason}
          isBlank={next === 'blank'}
          email={email}
          onEmail={setEmail}
          onAddress={(known) => {
            setIsKnown(known);
            setStep('password');
          }}
          onDone={finish}
        />
      ) : (
        <AccountForm
          exit={exit}
          step={step}
          email={email}
          onEmail={setEmail}
          isKnown={isKnown}
          isLogin={isLogin}
          onStep={setStep}
          onDone={finish}
        />
      )}
    </KeyboardAvoidingView>
  );
};

/** Title and text for each reason. */
const usePitch = (isLogin: boolean, reason: Reason, isBlank: boolean) => {
  const [first] = useActiveSignatures();
  if (isLogin) {
    return { lines: [t('account.back')], text: t('account.backText') };
  }
  if (reason === 'limit') {
    return {
      lines: [t('account.limit1'), t('account.limit2')],
      text: t(isBlank ? 'account.limitBlankText' : 'account.limitText'),
    };
  }
  if (reason === 'save' && first?.keepUntil) {
    return {
      lines: [t('account.save1'), t('account.save2')],
      text: tCount('account.saveText', daysLeft(first.keepUntil, new Date())),
    };
  }
  return {
    lines: [t('account.offer1'), t('account.offer2')],
    text: t('account.offerText'),
  };
};

/** False when the person closed the window of the provider. */
const loginWith = async (name: SocialLogin): Promise<boolean> => {
  const { loginWithGoogle, loginInBrowser } = useAccountStore.getState();
  if (name === 'google') {
    const identityToken = await askGoogle();
    if (identityToken) {
      await loginWithGoogle(identityToken);
    }
    return identityToken !== null;
  }
  if (!(await api.isLoginOpen(name))) {
    throw new ApiError(404);
  }
  const answer = await askInBrowser(name);
  if (answer) {
    await loginInBrowser(name, answer);
  }
  return answer !== null;
};

interface ChoiceProps {
  exit: React.ReactNode;
  isLogin: boolean;
  reason: Reason;
  isBlank: boolean;
  email: string;
  onEmail: (email: string) => void;
  /** The address is typed, and the server said whether it has an account. */
  onAddress: (isKnown: boolean | null) => void;
  onDone: () => void;
}

const Choice = ({
  exit,
  isLogin,
  reason,
  isBlank,
  email,
  onEmail,
  onAddress,
  onDone,
}: ChoiceProps) => {
  const { width, bottom, isLying, pictureWidth, room } = useStage();
  const { show, notice } = useNotice();
  const pitch = usePitch(isLogin, reason, isBlank);
  const page = useRef<ScrollViewInstance>(null);
  const [busy, setBusy] = useState<SocialLogin | 'email' | null>(null);

  const open = async (name: SocialLogin) => {
    setBusy(name);
    try {
      if (await loginWith(name)) {
        onDone();
      }
    } catch (error) {
      if (!(error instanceof ApiError)) {
        console.warn(`Sign-in with ${name}:`, error);
      }
      show(
        t(socialErrorKey(error), {
          name: SOCIAL_NAMES[name],
        })
      );
    } finally {
      setBusy(null);
    }
  };

  const goToPassword = async () => {
    if (!isEmail(email)) {
      show(t('account.invalidEmail'));
      return;
    }
    setBusy('email');
    try {
      onAddress(await api.isKnown(email.trim()));
    } catch (error) {
      show(t(accountErrorKey(error, 'account.invalidEmail')));
    } finally {
      setBusy(null);
    }
  };

  const texts = (
    <>
      <OutlinedText
        width={isLying ? pictureWidth : width - 40}
        size={48}
        style={!isLying && styles.title}
        lines={pitch.lines}
      />
      <Text style={[styles.pitch, isLying && { maxWidth: pictureWidth - 20 }]}>
        {pitch.text}
      </Text>
    </>
  );
  const choices = (
    <>
      <SocialButtons
        opening={busy === 'email' ? null : busy}
        disabled={busy !== null}
        onOpen={(name) => void open(name)}
      />
      <EmailStart
        email={email}
        isAsking={busy === 'email'}
        disabled={busy !== null}
        onEmail={onEmail}
        onNext={() => void goToPassword()}
      />
      <Text style={styles.rules}>{t('account.rules')}</Text>
    </>
  );
  if (isLying) {
    return (
      <>
        <SideBySide
          followsKeyboard
          corner={exit}
          sheet={palette.blanc}
          picture={
            <>
              <Mascot size={Math.min(200, room - 170)} />
              {texts}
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
    <>
      <ScrollView
        ref={page}
        contentContainerStyle={[
          styles.choice,
          { paddingBottom: bottom - 8, width },
        ]}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={false}
        // The keyboard takes the bottom, where the address is typed
        onLayout={() => page.current?.scrollToEnd({ animated: false })}
      >
        <View style={styles.star}>
          <Mascot size={236} />
        </View>
        {texts}
        {choices}
      </ScrollView>
      {notice}
    </>
  );
};

const styles = StyleSheet.create({
  choice: {
    alignItems: 'center',
    flexGrow: 1,
    gap: 16,
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
  },
  choices: {
    gap: 16,
  },
  page: {
    flex: 1,
  },
  pitch: {
    color: palette.ink,
    fontFamily: fonts.regular,
    fontSize: 17,
    lineHeight: 24,
    maxWidth: 300,
    textAlign: 'center',
  },
  rules: {
    color: palette.ink,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  star: {
    marginBottom: -22,
  },
  // The drawing of the title is taller than its letters
  title: {
    marginVertical: -7,
  },
});
