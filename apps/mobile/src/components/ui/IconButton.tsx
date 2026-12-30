import React, { useMemo } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useThemeTokens } from '@signature/ui/theme';
import { Icon, type IconName } from './Icon';

export interface IconButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

/** Round button with an icon and no text: `label` is read by VoiceOver. */
export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  label,
  onPress,
  disabled = false,
}) => {
  const theme = useThemeTokens();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        (pressed || disabled) && styles.faded,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={label}
    >
      <Icon name={icon} size="md" color={theme.colors.text.primary} />
    </Pressable>
  );
};

const createStyles = ({ colors, tokens }: ReturnType<typeof useThemeTokens>) =>
  StyleSheet.create({
    button: {
      alignItems: 'center',
      backgroundColor: colors.surface.card,
      borderColor: colors.border.contour,
      borderRadius: tokens.radii.full,
      borderWidth: tokens.contour.thin,
      height: 48,
      justifyContent: 'center',
      width: 48,
    },
    faded: {
      opacity: 0.4,
    },
  });
