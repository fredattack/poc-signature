// Log in, or create the account: same fields, same screen

import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { AccountForm } from '@/components/account/AccountForm';
import { PasswordInput } from '@/components/account/PasswordInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { t } from '@/i18n';
import {
  accountErrorKey,
  isEmail,
  MIN_PASSWORD_LENGTH,
} from '@/lib/account-errors';
import { useAccountStore } from '@/store/account-store';

export default function LoginScreen() {
  const router = useRouter();
  const { login, register } = useAccountStore.getState();
  const [isNew, setIsNew] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const submit = async () => {
    if (!isEmail(email)) {
      setError(t('account.invalidEmail'));
      return;
    }
    if (isNew && password.length < MIN_PASSWORD_LENGTH) {
      setError(t('account.passwordRule'));
      return;
    }
    setIsSending(true);
    setError(null);
    try {
      await (isNew ? register : login)(email.trim(), password);
      router.back();
    } catch (reason) {
      setError(
        t(
          accountErrorKey(
            reason,
            isNew ? 'account.emailTaken' : 'account.wrongCredentials'
          )
        )
      );
      setIsSending(false);
    }
  };

  return (
    <AccountForm
      title={t(isNew ? 'account.register' : 'account.login')}
      text={t('account.invite')}
      message={error ? { text: error, isError: true } : null}
    >
      <Input
        label={t('account.email')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        inputMode="email"
        textContentType="username"
      />
      <PasswordInput
        label={t('account.password')}
        helperText={isNew ? t('account.passwordRule') : undefined}
        value={password}
        onChangeText={setPassword}
        isNew={isNew}
        returnKeyType="go"
        onSubmitEditing={() => void submit()}
      />
      <Button
        title={t(isNew ? 'account.register' : 'account.login')}
        onPress={() => void submit()}
        variant="action"
        loading={isSending}
        disabled={isSending || !email || !password}
        fullWidth
      />
      <Button
        title={t(isNew ? 'account.hasAccount' : 'account.noAccount')}
        onPress={() => {
          setIsNew(!isNew);
          setError(null);
        }}
        variant="ghost"
        fullWidth
      />
      {!isNew && (
        <Button
          title={t('account.forgotten')}
          onPress={() =>
            router.push({ pathname: '/reset-password', params: { email } })
          }
          variant="ghost"
          fullWidth
        />
      )}
    </AccountForm>
  );
}
