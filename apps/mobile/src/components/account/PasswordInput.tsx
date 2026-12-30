import React, { useState } from 'react';
import { Pressable } from 'react-native';
import { useThemeTokens } from '@signature/ui/theme';
import { Icon } from '@/components/ui/Icon';
import { Input, type InputProps } from '@/components/ui/Input';
import { t } from '@/i18n';

interface PasswordInputProps extends InputProps {
  /** A password to choose, rather than the one of the account. */
  isNew?: boolean;
}

/** Password field that can be shown, to check what was typed. */
export const PasswordInput = ({
  isNew = false,
  ...props
}: PasswordInputProps) => {
  const { colors } = useThemeTokens();
  const [isShown, setIsShown] = useState(false);

  return (
    <Input
      autoCapitalize="none"
      autoComplete={isNew ? 'new-password' : 'current-password'}
      autoCorrect={false}
      textContentType={isNew ? 'newPassword' : 'password'}
      secureTextEntry={!isShown}
      suffixIcon={
        <Pressable
          onPress={() => setIsShown(!isShown)}
          accessibilityRole="button"
          accessibilityLabel={t(
            isShown ? 'account.hidePassword' : 'account.showPassword'
          )}
          hitSlop={12}
        >
          <Icon
            name={isShown ? 'eye-slash' : 'eye'}
            size="md"
            color={colors.text.secondary}
          />
        </Pressable>
      }
      {...props}
    />
  );
};
