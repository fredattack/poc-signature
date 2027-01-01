import React, { useState } from 'react';
import {
  type StyleProp,
  StyleSheet,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { Text, TextInput, View } from './native';
import { fonts, palette } from '@signature/ui/theme';
import { Icon, type IconName } from '@/components/ui/Icon';
import { t } from '@/i18n';
import { RoundButton } from './Buttons';

interface FieldProps extends TextInputProps {
  label: string;
  hint?: string;
  isBig?: boolean;
  /** Only read aloud, when the placeholder says enough. */
  isLabelHidden?: boolean;
  /** Drawn in the field, which then has no label above it. */
  icon?: IconName;
  containerStyle?: StyleProp<ViewStyle>;
}

export const Field = ({
  label,
  hint,
  isBig,
  icon,
  isLabelHidden = icon !== undefined,
  containerStyle,
  style,
  ...props
}: FieldProps) => (
  <View style={[styles.field, containerStyle]}>
    {!isLabelHidden && (
      <Text style={[styles.label, isBig && styles.bigLabel]}>{label}</Text>
    )}
    <TextInput
      accessibilityLabel={label}
      placeholderTextColor={palette.gris}
      style={[
        styles.input,
        isBig && styles.bigInput,
        icon && styles.inputWithIcon,
        style,
      ]}
      {...props}
    />
    {icon && (
      <View style={styles.icon} pointerEvents="none">
        <Icon name={icon} size={22} weight="bold" color={palette.ink} />
      </View>
    )}
    {hint && <Text style={styles.hint}>{hint}</Text>}
  </View>
);

interface PasswordFieldProps extends FieldProps {
  /** A password to choose, rather than the one of the account. */
  isNew?: boolean;
}

/** Password that can be shown, to check what was typed. */
export const PasswordField = ({
  isNew = false,
  ...props
}: PasswordFieldProps) => {
  const [isShown, setIsShown] = useState(false);
  return (
    <View>
      <Field
        autoCapitalize="none"
        autoComplete={isNew ? 'new-password' : 'current-password'}
        autoCorrect={false}
        textContentType={isNew ? 'newPassword' : 'password'}
        secureTextEntry={!isShown}
        style={styles.password}
        {...props}
      />
      <RoundButton
        icon={isShown ? 'eye-slash' : 'eye'}
        label={t(isShown ? 'account.hidePassword' : 'account.showPassword')}
        onPress={() => setIsShown(!isShown)}
        style={styles.eye}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  bigInput: {
    borderRadius: 20,
    borderWidth: 4,
    fontFamily: fonts.bold,
    fontSize: 19,
    height: 58,
  },
  bigLabel: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
  },
  eye: {
    position: 'absolute',
    right: 4,
    top: 29,
  },
  field: {
    gap: 6,
  },
  hint: {
    color: palette.sauge800,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  icon: {
    left: 14,
    position: 'absolute',
    top: 16,
  },
  input: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderRadius: 18,
    borderWidth: 3,
    color: palette.ink,
    fontFamily: fonts.regular,
    fontSize: 17,
    height: 54,
    paddingHorizontal: 16,
  },
  inputWithIcon: {
    fontSize: 16,
    paddingLeft: 43,
    paddingRight: 8,
  },
  label: {
    color: palette.sauge800,
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
  },
  password: {
    paddingRight: 56,
  },
});
