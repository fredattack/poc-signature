import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import {
  KeyboardAvoidingView,
  ScrollView,
  Text,
  View,
} from '@/components/design/native';
import { useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, RoundButton } from '@/components/design/Buttons';
import { PasswordField } from '@/components/design/Field';
import { Mascot } from '@/components/design/Mascot';
import { TopBar } from '@/components/design/Pieces';
import { COLUMN, Screen, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { t, type TranslationKey } from '@/i18n';
import { accountErrorKey } from '@/lib/account-errors';
import { useGoTo } from '@/lib/navigation';
import { ApiError } from '@/services/cloud/api';
import { useAccountStore } from '@/store/account-store';

export default function DeleteAccountScreen() {
  return (
    <Screen background={palette.creme}>
      <DeleteAccount />
    </Screen>
  );
}

const DeleteAccount = () => {
  const router = useRouter();
  const goTo = useGoTo();
  const { width, bottom } = useStage();
  const [password, setPassword] = useState('');
  const [needsPassword, setNeedsPassword] = useState(
    () => !useAccountStore.getState().account?.isGoogle
  );
  const [error, setError] = useState<TranslationKey | null>(null);
  const [isSending, setIsSending] = useState(false);

  const erase = async () => {
    if (needsPassword && !password) {
      setError('account.passwordMissing');
      return;
    }
    setIsSending(true);
    setError(null);
    try {
      await useAccountStore.getState().deleteAccount(password || undefined);
      goTo('home');
    } catch (reason) {
      setError(
        accountErrorKey(
          reason,
          needsPassword ? 'account.wrongPassword' : 'account.passwordMissing'
        )
      );
      // A password was added since the account was opened with Google
      if (reason instanceof ApiError && reason.status === 422) {
        setNeedsPassword(true);
      }
      setIsSending(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <TopBar>
        <RoundButton
          icon="chevron-left"
          label={t('common.back')}
          onPress={() => router.back()}
        />
      </TopBar>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottom, width: Math.min(width, COLUMN) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mascot}>
          <Mascot size={180} />
        </View>
        <Text style={[text.title, styles.centered]} accessibilityRole="header">
          {t('account.deleteTitle')}
        </Text>
        <Text style={[text.body, styles.centered]}>
          {t('account.deleteText')}
        </Text>
        {needsPassword && (
          <PasswordField
            label={t('account.deletePassword')}
            value={password}
            onChangeText={setPassword}
          />
        )}
        {error && (
          <Text style={styles.error} accessibilityRole="alert">
            {t(error)}
          </Text>
        )}
        <View style={styles.buttons}>
          <PillButton
            title={t('account.delete')}
            variant="danger"
            onPress={() => void erase()}
            loading={isSending}
            disabled={isSending}
          />
          <PillButton
            title={t('account.keep')}
            variant="green"
            onPress={() => router.back()}
            disabled={isSending}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  buttons: {
    gap: 12,
    marginTop: 'auto',
  },
  centered: {
    textAlign: 'center',
  },
  content: {
    alignSelf: 'center',
    flexGrow: 1,
    gap: 16,
    paddingHorizontal: 24,
  },
  error: {
    color: palette.brique,
    fontFamily: fonts.semibold,
    fontSize: 15,
  },
  mascot: {
    alignItems: 'center',
  },
  page: {
    flex: 1,
  },
});
