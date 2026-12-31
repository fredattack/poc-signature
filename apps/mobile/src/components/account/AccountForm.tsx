// The e-mail side of the account: create, log in, or change the password

import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { fonts, palette } from '@signature/ui/theme';
import { ScrollView, Text, View } from '@/components/design/native';
import { PillButton, TextLink } from '@/components/design/Buttons';
import { Field, PasswordField } from '@/components/design/Field';
import { Mascot } from '@/components/design/Mascot';
import { OutlinedText } from '@/components/design/OutlinedText';
import { OutlinedCard } from '@/components/design/Pieces';
import { SideBySide, useStage } from '@/components/design/Screen';
import { t, type TranslationKey } from '@/i18n';
import {
  accountErrorKey,
  isEmail,
  MIN_PASSWORD_LENGTH,
} from '@/lib/account-errors';
import { api } from '@/services/cloud/api';
import { useAccountStore } from '@/store/account-store';

type FormStep = 'mail' | 'forgotten' | 'code';

interface AccountFormProps {
  /** The button to leave, for a screen held sideways. */
  exit: React.ReactNode;
  step: FormStep;
  isNew: boolean;
  onStep: (step: FormStep) => void;
  onDone: () => void;
}

export const AccountForm = ({
  exit,
  step,
  isNew,
  onStep,
  onDone,
}: AccountFormProps) => {
  const { width, bottom, isLying, pictureWidth, room } = useStage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<{
    key: TranslationKey;
    isError: boolean;
  } | null>(null);
  const [isSending, setIsSending] = useState(false);

  const refuse = (key: TranslationKey) => setMessage({ key, isError: true });

  /** What stops the form before asking the server. */
  const problem = (): TranslationKey | null => {
    const isChoosing = step === 'code' || (step === 'mail' && isNew);
    if (step === 'code' && !code.trim()) {
      return 'account.codeMissing';
    }
    if (!isEmail(email)) {
      return 'account.invalidEmail';
    }
    if (isChoosing && password.length < MIN_PASSWORD_LENGTH) {
      return 'account.passwordTooShort';
    }
    return step === 'mail' && !password ? 'account.passwordMissing' : null;
  };

  const send = async () => {
    const address = email.trim();
    switch (step) {
      case 'mail': {
        const { login, register } = useAccountStore.getState();
        await (isNew ? register : login)(address, password);
        onDone();
        break;
      }
      case 'forgotten':
        await api.sendResetCode(address);
        setPassword('');
        setMessage({ key: 'account.codeSent', isError: false });
        onStep('code');
        break;
      case 'code':
        await api.resetPassword(address, code.trim(), password);
        setPassword('');
        setCode('');
        setMessage({ key: 'account.passwordChanged', isError: false });
        onStep('mail');
        break;
    }
  };

  const submit = async () => {
    const key = problem();
    if (key) {
      refuse(key);
      return;
    }
    setIsSending(true);
    setMessage(null);
    try {
      await send();
    } catch (error) {
      refuse(accountErrorKey(error, REFUSED[isNew ? 'register' : step]));
    } finally {
      setIsSending(false);
    }
  };

  const { lines, text, action } = pageOf(step, isNew);
  const fieldProps = {
    autoCapitalize: 'none',
    autoCorrect: false,
  } as const;

  const texts = (
    <>
      <OutlinedText
        width={isLying ? pictureWidth : width - 48}
        size={42}
        lines={lines}
      />
      <Text style={[styles.text, isLying && styles.textLying]}>{t(text)}</Text>
    </>
  );
  const form = (
    <>
      {message && (
        <View
          style={[
            styles.message,
            message.isError ? styles.messageError : styles.messageInfo,
          ]}
          accessibilityRole="alert"
        >
          <Text
            style={[
              styles.messageText,
              message.isError && styles.messageErrorText,
            ]}
          >
            {t(message.key)}
          </Text>
        </View>
      )}
      {step === 'code' ? (
        <Field
          {...fieldProps}
          label={t('account.code')}
          value={code}
          onChangeText={setCode}
          autoCapitalize="characters"
          autoComplete="one-time-code"
        />
      ) : (
        <Field
          {...fieldProps}
          label={t('account.email')}
          value={email}
          onChangeText={setEmail}
          autoComplete="email"
          inputMode="email"
          textContentType="username"
        />
      )}
      {step !== 'forgotten' && (
        <PasswordField
          key={step}
          label={t(
            step === 'code' ? 'account.newPassword' : 'account.password'
          )}
          hint={
            step === 'code' || isNew ? t('account.passwordRule') : undefined
          }
          isNew={step === 'code' || isNew}
          value={password}
          onChangeText={setPassword}
          returnKeyType="go"
          onSubmitEditing={() => void submit()}
        />
      )}
      <PillButton
        title={t(action)}
        onPress={() => void submit()}
        loading={isSending}
        disabled={isSending}
      />
      {step === 'mail' && !isNew && (
        <TextLink
          title={t('account.forgotten')}
          onPress={() => {
            setMessage(null);
            onStep('forgotten');
          }}
        />
      )}
    </>
  );
  if (isLying) {
    return (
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
        {form}
      </SideBySide>
    );
  }
  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingBottom: bottom, width }]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {texts}
      <OutlinedCard style={styles.card}>{form}</OutlinedCard>
      <View style={styles.mascot}>
        <Mascot size={150} />
      </View>
    </ScrollView>
  );
};

/** What a refusal of the server means, for each form. */
const REFUSED = {
  register: 'account.emailTaken',
  mail: 'account.wrongCredentials',
  forgotten: 'account.invalidEmail',
  code: 'account.wrongCode',
} as const;

const pageOf = (
  step: FormStep,
  isNew: boolean
): {
  lines: string[];
  text: TranslationKey;
  action: TranslationKey;
} => {
  switch (step) {
    case 'forgotten':
      return {
        lines: [t('account.forgotten1'), t('account.forgotten2')],
        text: 'account.forgottenText',
        action: 'account.sendCode',
      };
    case 'code':
      return {
        lines: [t('account.check1'), t('account.check2')],
        text: 'account.checkText',
        action: 'account.changePassword',
      };
    default:
      return isNew
        ? {
            lines: [t('account.create')],
            text: 'account.createText',
            action: 'account.register',
          }
        : {
            lines: [t('account.back')],
            text: 'account.backFormText',
            action: 'account.login',
          };
  }
};

const styles = StyleSheet.create({
  card: {
    gap: 14,
  },
  content: {
    alignSelf: 'center',
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  mascot: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
    marginTop: 16,
  },
  message: {
    borderRadius: 14,
    padding: 12,
  },
  messageError: {
    backgroundColor: palette.briqueClair,
  },
  messageErrorText: {
    color: palette.brique,
  },
  messageInfo: {
    backgroundColor: palette.sauge100,
  },
  messageText: {
    color: palette.ink,
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 21,
  },
  text: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 24,
    marginBottom: 18,
    marginTop: 4,
    textAlign: 'center',
  },
  textLying: {
    marginBottom: 0,
  },
});
