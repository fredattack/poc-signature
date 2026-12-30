// Choose a new password with a code received by email

import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AccountForm } from '@/components/account/AccountForm';
import { PasswordInput } from '@/components/account/PasswordInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { t, type TranslationKey } from '@/i18n';
import {
  accountErrorKey,
  isEmail,
  MIN_PASSWORD_LENGTH,
} from '@/lib/account-errors';
import { api } from '@/services/cloud/api';

type Step = 'email' | 'code' | 'done';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState(params.email ?? '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);
  const [isSending, setIsSending] = useState(false);

  const fail = (key: TranslationKey) =>
    setMessage({ text: t(key), isError: true });

  const run = async (
    refused: TranslationKey,
    next: Step,
    done: TranslationKey,
    action: () => Promise<void>
  ) => {
    setIsSending(true);
    setMessage(null);
    try {
      await action();
      setStep(next);
      setMessage({ text: t(done), isError: false });
    } catch (reason) {
      fail(accountErrorKey(reason, refused));
    } finally {
      setIsSending(false);
    }
  };

  const sendCode = () =>
    isEmail(email)
      ? void run('account.invalidEmail', 'code', 'account.codeSent', () =>
          api.sendResetCode(email.trim())
        )
      : fail('account.invalidEmail');

  const changePassword = () =>
    password.length >= MIN_PASSWORD_LENGTH
      ? void run('account.wrongCode', 'done', 'account.passwordChanged', () =>
          api.resetPassword(email.trim(), code, password)
        )
      : fail('account.passwordRule');

  return (
    <AccountForm
      title={t('account.resetTitle')}
      text={t('account.resetText')}
      message={message}
    >
      {step === 'email' && (
        <>
          <Input
            label={t('account.email')}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            inputMode="email"
          />
          <Button
            title={t('account.sendCode')}
            onPress={sendCode}
            variant="action"
            loading={isSending}
            disabled={isSending || !email}
            fullWidth
          />
        </>
      )}
      {step === 'code' && (
        <>
          <Input
            label={t('account.code')}
            value={code}
            onChangeText={setCode}
            autoCapitalize="characters"
            autoComplete="one-time-code"
            autoCorrect={false}
          />
          <PasswordInput
            label={t('account.newPassword')}
            helperText={t('account.passwordRule')}
            value={password}
            onChangeText={setPassword}
            isNew
          />
          <Button
            title={t('account.changePassword')}
            onPress={changePassword}
            variant="action"
            loading={isSending}
            disabled={isSending || !code || !password}
            fullWidth
          />
        </>
      )}
      {step === 'done' && (
        <Button
          title={t('account.login')}
          onPress={() => router.back()}
          variant="action"
          fullWidth
        />
      )}
    </AccountForm>
  );
}
