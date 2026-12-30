import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SignatureColor } from '@signature/shared/types';
import { useThemeTokens } from '@signature/ui/theme';
import { t, type TranslationKey } from '@/i18n';
import { STROKE_HEX } from '@/lib/strokes';
import { useHaptics } from '@/hooks/useHaptics';

interface Swatch<Value extends string> {
  value: Value;
  hex: string;
  name: TranslationKey;
}

export const INKS: Swatch<SignatureColor>[] = [
  SignatureColor.White,
  SignatureColor.Black,
  SignatureColor.Blue,
  SignatureColor.Red,
  SignatureColor.SageGreen,
].map((value) => ({
  value,
  hex: STROKE_HEX[value],
  name: `colors.${value}` as const,
}));

export const BACKGROUNDS: Swatch<string>[] = [
  { value: '#FFFFFF', hex: '#FFFFFF', name: 'colors.white' },
  { value: '#F2F4ED', hex: '#F2F4ED', name: 'colors.pearl' },
  { value: '#D4C5B1', hex: '#D4C5B1', name: 'colors.beige' },
  { value: '#A8C5DA', hex: '#A8C5DA', name: 'colors.lightBlue' },
  { value: '#000000', hex: '#000000', name: 'colors.black' },
];

export const DEFAULT_BACKGROUND = '#FFFFFF';

export interface SwatchesProps<Value extends string> {
  options: Swatch<Value>[];
  value: Value;
  label: 'colors.ink' | 'colors.background';
  disabled?: boolean;
  onChange: (value: Value) => void;
}

export const Swatches = <Value extends string>({
  options,
  value,
  label,
  disabled = false,
  onChange,
}: SwatchesProps<Value>) => {
  const theme = useThemeTokens();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const haptics = useHaptics();

  return (
    <View style={styles.row}>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            disabled={disabled}
            onPress={() => {
              haptics.triggerSelection();
              onChange(option.value);
            }}
            style={[styles.ring, isSelected && styles.ringSelected]}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected, disabled }}
            accessibilityLabel={t(label, { color: t(option.name) })}
          >
            <View style={[styles.dot, { backgroundColor: option.hex }]} />
          </Pressable>
        );
      })}
    </View>
  );
};

const createStyles = ({ colors, tokens }: ReturnType<typeof useThemeTokens>) =>
  StyleSheet.create({
    dot: {
      borderColor: colors.border.contour,
      borderRadius: tokens.radii.full,
      borderWidth: 2,
      height: 30,
      width: 30,
    },
    ring: {
      alignItems: 'center',
      borderColor: 'transparent',
      borderRadius: tokens.radii.full,
      borderWidth: 3,
      height: tokens.layout.touchTarget,
      justifyContent: 'center',
      width: tokens.layout.touchTarget,
    },
    ringSelected: {
      borderColor: colors.brand.action,
    },
    row: {
      flexDirection: 'row',
      gap: tokens.spacing.micro,
    },
  });
