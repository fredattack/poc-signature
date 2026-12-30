import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeTokens } from '@signature/ui/theme';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { t } from '@/i18n';
import { accountErrorKey } from '@/lib/account-errors';
import { PasswordInput } from './PasswordInput';
import { useAccountStore } from '@/store/account-store';

/** The account in the settings: invite, or state of the sync and way out. */
export const AccountCard = () => {
  const router = useRouter();
  const theme = useThemeTokens();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { account, syncState, sync, logout } = useAccountStore();
  const [isDeleting, setIsDeleting] = useState(false);

  if (!account) {
    return (
      <Card>
        <Text style={styles.title}>{t('account.title')}</Text>
        <Text style={styles.text}>{t('account.invite')}</Text>
        <Button
          title={t('account.login')}
          onPress={() => router.push('/login')}
          variant="secondary"
          fullWidth
        />
      </Card>
    );
  }

  const confirmLogout = () =>
    Alert.alert(t('account.logoutTitle'), t('account.logoutText'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('account.logout'), onPress: () => void logout() },
    ]);

  return (
    <Card>
      <Text style={styles.title}>{t('account.title')}</Text>
      <Text style={styles.text}>{account.email}</Text>
      <Text style={styles.text}>
        {t(
          syncState === 'failed'
            ? 'account.syncFailed'
            : syncState === 'syncing'
              ? 'account.syncing'
              : 'account.synced'
        )}
      </Text>
      {syncState === 'failed' && (
        <Button
          title={t('account.syncNow')}
          onPress={() => void sync()}
          variant="secondary"
          fullWidth
        />
      )}
      <Button
        title={t('account.logout')}
        onPress={confirmLogout}
        variant="secondary"
        fullWidth
      />
      {isDeleting ? (
        <DeleteAccount onCancel={() => setIsDeleting(false)} />
      ) : (
        <Button
          title={t('account.delete')}
          onPress={() => setIsDeleting(true)}
          variant="ghost"
          fullWidth
        />
      )}
    </Card>
  );
};

const DeleteAccount = ({ onCancel }: { onCancel: () => void }) => {
  const theme = useThemeTokens();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const deleteAccount = useAccountStore((state) => state.deleteAccount);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [isSending, setIsSending] = useState(false);

  const submit = async () => {
    setIsSending(true);
    setError(undefined);
    try {
      await deleteAccount(password);
      Alert.alert(t('account.deleted'));
    } catch (reason) {
      setError(t(accountErrorKey(reason, 'account.wrongPassword')));
      setIsSending(false);
    }
  };

  return (
    <>
      <Text style={[styles.text, styles.warning]}>
        {t('account.deleteText')}
      </Text>
      <PasswordInput
        label={t('account.password')}
        value={password}
        onChangeText={setPassword}
        error={error}
      />
      <Button
        title={t('account.delete')}
        onPress={() => void submit()}
        variant="primary"
        loading={isSending}
        disabled={isSending || !password}
        fullWidth
      />
      <Button
        title={t('common.cancel')}
        onPress={onCancel}
        variant="ghost"
        fullWidth
      />
    </>
  );
};

const createStyles = ({ colors, tokens }: ReturnType<typeof useThemeTokens>) =>
  StyleSheet.create({
    text: {
      color: colors.text.secondary,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
      lineHeight: tokens.typography.body.lineHeight,
      marginBottom: tokens.spacing.xs,
    },
    title: {
      color: colors.text.primary,
      fontFamily: tokens.typography.headingS.fontFamily,
      fontSize: tokens.typography.headingS.fontSize,
      lineHeight: tokens.typography.headingS.lineHeight,
    },
    warning: {
      marginTop: tokens.spacing.sm,
    },
  });
