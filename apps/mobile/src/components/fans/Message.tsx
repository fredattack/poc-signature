import React from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { palette } from '@signature/ui/theme';
import { PillButton } from '@/components/design/Buttons';
import { Mascot } from '@/components/design/Mascot';
import { Text, View } from '@/components/design/native';
import { OutlinedCard } from '@/components/design/Pieces';
import { useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { errorText } from '@/hooks/useFans';
import { t } from '@/i18n';

/** Said by the mascot when there is nothing to list. */
export const Message = ({
  title,
  children,
  action,
}: {
  title?: string;
  children: string;
  action?: React.ReactNode;
}) => {
  const { isLying } = useStage();
  return (
    <View style={styles.message}>
      <Mascot size={isLying ? 110 : 170} />
      <OutlinedCard style={styles.card}>
        {title && <Text style={[text.title, styles.title]}>{title}</Text>}
        <Text style={[text.body, styles.text]}>{children}</Text>
        {action}
      </OutlinedCard>
    </View>
  );
};

/** While a page is read, and when it could not be. */
export const Loading = ({
  error,
  onRetry,
}: {
  error?: unknown;
  onRetry: () => void;
}) =>
  error ? (
    <Message
      action={
        <PillButton
          title={t('account.retry')}
          variant="small"
          onPress={onRetry}
        />
      }
    >
      {errorText(error)}
    </Message>
  ) : (
    <ActivityIndicator
      style={styles.loading}
      size="large"
      color={palette.ink}
    />
  );

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    gap: 10,
  },
  loading: {
    marginVertical: 60,
  },
  message: {
    alignItems: 'center',
    alignSelf: 'center',
    gap: 8,
    maxWidth: 420,
    width: '100%',
  },
  text: {
    textAlign: 'center',
  },
  title: {
    fontSize: 26,
    letterSpacing: -0.9,
    lineHeight: 29,
    textAlign: 'center',
  },
});
