import React, { useMemo } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeTokens } from '@signature/ui/theme';
import { Header } from '@/components/shared/Header';
import { Icon } from '@/components/ui/Icon';
import { t } from '@/i18n';

interface AccountFormProps {
  title: string;
  text: string;
  /** What went wrong, or what was done. On top: the keyboard hides the rest. */
  message?: { text: string; isError: boolean } | null;
  children: React.ReactNode;
}

/** Page of the account: a title, a sentence, fields, and the answer. */
export const AccountForm = ({
  title,
  text,
  message,
  children,
}: AccountFormProps) => {
  const router = useRouter();
  const theme = useThemeTokens();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Header
        title={title}
        leftAction={
          <Icon
            name="chevron-left"
            size="md"
            color={theme.colors.text.primary}
          />
        }
        leftLabel={t('common.back')}
        onLeftPress={() => router.back()}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.text}>{text}</Text>
        {message && (
          <View accessibilityLiveRegion="polite">
            <Text
              style={[styles.text, message.isError && styles.error]}
              accessibilityRole="alert"
            >
              {message.text}
            </Text>
          </View>
        )}
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = ({ colors, tokens }: ReturnType<typeof useThemeTokens>) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.surface.background,
      flex: 1,
    },
    content: {
      gap: tokens.spacing.xs,
      padding: tokens.spacing.sm,
      paddingBottom: tokens.spacing.xl,
    },
    error: {
      color: colors.feedback.critical,
    },
    text: {
      color: colors.text.secondary,
      fontFamily: tokens.typography.body.fontFamily,
      fontSize: tokens.typography.body.fontSize,
      lineHeight: tokens.typography.body.lineHeight,
      marginBottom: tokens.spacing.xs,
    },
  });
