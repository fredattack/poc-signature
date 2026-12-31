import React from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { fonts, palette } from '@signature/ui/theme';
import { Pressable, Text, View } from '@/components/design/native';
import { SOCIAL_LOGINS, SOCIAL_NAMES, type SocialLogin } from '@/constants/app';
import { t } from '@/i18n';
import { SocialLogo } from './SocialLogo';

interface SocialButtonsProps {
  names?: SocialLogin[];
  opening: SocialLogin | null;
  disabled: boolean;
  onOpen: (name: SocialLogin) => void;
}

/** Large rounds side by side. One alone would look lost: it takes the width. */
export const SocialButtons = ({
  names = SOCIAL_LOGINS,
  opening,
  disabled,
  onOpen,
}: SocialButtonsProps) => {
  const isAlone = names.length === 1;
  const side = names.length > 3 ? 76 : 96;
  return (
    <View style={[styles.row, names.length === 2 && styles.pair]}>
      {names.map((name) => {
        const label = t('account.continueWith', { name: SOCIAL_NAMES[name] });
        const isOpening = opening === name;
        const face = isOpening ? (
          <ActivityIndicator color={palette.ink} />
        ) : (
          <SocialLogo name={name} size={isAlone ? 26 : 42} />
        );
        return (
          <Pressable
            key={name}
            onPress={() => onOpen(name)}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ busy: isOpening, disabled }}
            style={({ pressed }) => [
              isAlone ? styles.pill : styles.item,
              isAlone && isOpening && styles.opening,
              names.length > 2 && styles.share,
              pressed && styles.pressed,
            ]}
          >
            {isAlone ? (
              face
            ) : (
              <View
                style={[
                  styles.round,
                  { height: side, width: side },
                  isOpening && styles.opening,
                ]}
              >
                {face}
              </View>
            )}
            <Text
              style={isAlone ? styles.title : styles.name}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {isAlone ? label : SOCIAL_NAMES[name]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  item: {
    alignItems: 'center',
    gap: 8,
  },
  name: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 20,
  },
  opening: {
    backgroundColor: palette.sauge100,
  },
  pair: {
    gap: 24,
  },
  pill: {
    alignItems: 'center',
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderRadius: 999,
    borderWidth: 3,
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    minHeight: 58,
    paddingHorizontal: 20,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  round: {
    alignItems: 'center',
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderRadius: 999,
    borderWidth: 4,
    justifyContent: 'center',
  },
  row: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 4,
  },
  share: {
    flex: 1,
  },
  title: {
    color: palette.ink,
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 18,
  },
});
