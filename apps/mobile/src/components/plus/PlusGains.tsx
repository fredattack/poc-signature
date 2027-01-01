import React from 'react';
import { StyleSheet } from 'react-native';
import { fonts, palette } from '@signature/ui/theme';
import { Text, View } from '@/components/design/native';
import { Icon, type IconName } from '@/components/ui/Icon';
import { HAS_FREE_VERSION } from '@/constants/app';
import { t, type TranslationKey } from '@/i18n';
import { useFansStore } from '@/store/fans-store';

/** What signIdol+ adds to this build: nothing it already gives for free. */
export const PlusGains = ({
  color = palette.rose,
}: {
  /** Of the icons. */
  color?: string;
}) => {
  const hasFans = useFansStore((state) => state.isOpen);
  const gains: [IconName, TranslationKey, boolean][] = [
    ['images', 'offer.wall', HAS_FREE_VERSION],
    ['sparkle', 'offer.retouch', true],
    ['check-circle', 'offer.noAds', HAS_FREE_VERSION],
    ['ticket', 'offer.challenges', hasFans],
  ];
  return gains.map(
    ([icon, key, isGained]) =>
      isGained && (
        <View key={key} style={styles.gain}>
          <Icon name={icon} size={26} weight="bold" color={color} />
          <Text style={styles.text}>{t(key)}</Text>
        </View>
      )
  );
};

const styles = StyleSheet.create({
  gain: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  text: {
    color: palette.ink,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
  },
});
