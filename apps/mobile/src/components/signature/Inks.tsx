import React from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, View } from '@/components/design/native';
import { SignatureColor } from '@signature/shared/types';
import { palette } from '@signature/ui/theme';
import { t } from '@/i18n';
import { STROKE_HEX } from '@/lib/strokes';
import { useHaptics } from '@/hooks/useHaptics';

export const DEFAULT_INK = SignatureColor.Violet;

const INKS = [
  SignatureColor.Violet,
  SignatureColor.Black,
  SignatureColor.Pink,
  SignatureColor.White,
];

interface InksProps {
  value: SignatureColor;
  onChange: (ink: SignatureColor) => void;
  /** Two by two, for a narrow panel. */
  isSquare?: boolean;
  disabled?: boolean;
}

/** The pens. */
export const Inks = ({
  value,
  onChange,
  isSquare = false,
  disabled = false,
}: InksProps) => {
  const haptics = useHaptics();
  return (
    <View
      style={[styles.row, isSquare && styles.square]}
      accessibilityRole="radiogroup"
    >
      {INKS.map((ink) => {
        const isSelected = ink === value;
        return (
          <Pressable
            key={ink}
            disabled={disabled}
            onPress={() => {
              haptics.triggerSelection();
              onChange(ink);
            }}
            style={styles.target}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected, disabled }}
            accessibilityLabel={t('sign.ink', { color: t(`colors.${ink}`) })}
          >
            <View style={[styles.ring, isSelected && styles.ringSelected]}>
              <View
                style={[
                  styles.dot,
                  isSelected && styles.dotSelected,
                  { backgroundColor: STROKE_HEX[ink] },
                  ink === SignatureColor.White && !isSelected && styles.white,
                ]}
              />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  dot: {
    borderColor: palette.blanc,
    borderRadius: 999,
    borderWidth: 3,
    height: 30,
    width: 30,
  },
  dotSelected: {
    height: 34,
    width: 34,
  },
  ring: {
    borderColor: 'transparent',
    borderRadius: 999,
    borderWidth: 3,
  },
  ringSelected: {
    borderColor: palette.ink,
  },
  row: {
    flexDirection: 'row',
    gap: 4,
  },
  square: {
    alignSelf: 'center',
    flexWrap: 'wrap',
    width: 100,
  },
  target: {
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  white: {
    borderColor: palette.sauge500,
  },
});
