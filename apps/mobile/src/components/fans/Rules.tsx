import React from 'react';
import { StyleSheet } from 'react-native';
import { palette } from '@signature/ui/theme';
import { Text, View } from '@/components/design/native';
import { OutlinedCard } from '@/components/design/Pieces';
import { text } from '@/components/design/text';
import { Icon } from '@/components/ui/Icon';
import { SUPPORT_EMAIL } from '@/constants/app';
import { t } from '@/i18n';

const RULES = [
  'fans.rule1',
  'fans.rule2',
  'fans.rule3',
  'fans.rule4',
  'fans.rule5',
  'fans.rule6',
] as const;

/** What may be published; accepted before the first selfie. */
export const Rules = () => (
  <OutlinedCard style={styles.card}>
    {RULES.map((rule) => (
      <View key={rule} style={styles.rule}>
        <Icon name="star" size={22} weight="fill" color={palette.rose} />
        <Text style={[text.body, styles.text]}>{t(rule)}</Text>
      </View>
    ))}
    {SUPPORT_EMAIL && (
      <Text style={text.label}>
        {t('fans.rulesContact', { email: SUPPORT_EMAIL })}
      </Text>
    )}
  </OutlinedCard>
);

const styles = StyleSheet.create({
  card: {
    gap: 12,
  },
  rule: {
    flexDirection: 'row',
    gap: 10,
  },
  text: {
    color: palette.ink,
    flex: 1,
  },
});
