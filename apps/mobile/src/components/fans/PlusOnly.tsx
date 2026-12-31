import React from 'react';
import { useRouter } from 'expo-router';
import { PillButton } from '@/components/design/Buttons';
import { Text } from '@/components/design/native';
import { text } from '@/components/design/text';
import { HAS_FREE_VERSION } from '@/constants/app';
import { t } from '@/i18n';
import { usePlusStore } from '@/store/plus-store';

/** Instead of the button to play: what it takes, and the way to it. */
export const PlusOnly = () => {
  const router = useRouter();
  const isPlus = usePlusStore((state) => state.isPlus);
  return (
    <>
      <Text style={[text.label, { textAlign: 'center' }]}>
        {t('fans.plusOnly')}
        {!HAS_FREE_VERSION && ` ${t('plus.soon')}`}
      </Text>
      {HAS_FREE_VERSION && !isPlus && (
        <PillButton
          title={t('offer.take')}
          onPress={() =>
            router.push({ pathname: '/plus', params: { reason: 'challenges' } })
          }
        />
      )}
    </>
  );
};
