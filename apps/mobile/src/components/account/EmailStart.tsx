import React from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { fonts, palette } from '@signature/ui/theme';
import { RoundButton } from '@/components/design/Buttons';
import { Text, TextInput, View } from '@/components/design/native';
import { t } from '@/i18n';

interface EmailStartProps {
  email: string;
  isAsking: boolean;
  disabled: boolean;
  onEmail: (email: string) => void;
  onNext: () => void;
}

/** The address alone: what comes next depends on whether it has an account. */
export const EmailStart = ({
  email,
  isAsking,
  disabled,
  onEmail,
  onNext,
}: EmailStartProps) => (
  <View style={styles.block}>
    <Text style={styles.label}>{t('account.orEmail')}</Text>
    <View>
      <TextInput
        accessibilityLabel={t('account.email')}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        editable={!disabled}
        inputMode="email"
        onChangeText={onEmail}
        onSubmitEditing={onNext}
        placeholder={t('account.emailExample')}
        placeholderTextColor={palette.mousse}
        returnKeyType="next"
        style={styles.input}
        submitBehavior="submit"
        textContentType="username"
        value={email}
      />
      {isAsking ? (
        <View style={[styles.next, styles.asking]}>
          <ActivityIndicator color={palette.blanc} />
        </View>
      ) : (
        <RoundButton
          icon="arrow-right"
          iconSize={20}
          label={t('account.withEmail')}
          onPress={onNext}
          color={palette.blanc}
          background={palette.rose}
          disabled={disabled}
          style={styles.next}
        />
      )}
    </View>
  </View>
);

const styles = StyleSheet.create({
  asking: {
    alignItems: 'center',
    backgroundColor: palette.rose,
    borderRadius: 999,
    justifyContent: 'center',
  },
  block: {
    alignSelf: 'stretch',
    gap: 6,
    marginTop: 4,
  },
  input: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderRadius: 999,
    borderWidth: 3,
    color: palette.ink,
    fontFamily: fonts.regular,
    fontSize: 17,
    height: 58,
    paddingLeft: 20,
    paddingRight: 64,
  },
  label: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 21,
    textAlign: 'center',
  },
  next: {
    borderColor: palette.ink,
    borderWidth: 3,
    height: 46,
    position: 'absolute',
    right: 6,
    top: 6,
    width: 46,
  },
});
