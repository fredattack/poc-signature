import React from 'react';
import { useRouter } from 'expo-router';
import { PillButton } from '@/components/design/Buttons';
import { Text } from '@/components/design/native';
import { text } from '@/components/design/text';
import { HAS_CODES, HAS_FREE_VERSION } from '@/constants/app';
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
        {!HAS_FREE_VERSION && !HAS_CODES && ` ${t('plus.soon')}`}
      </Text>
      {(HAS_FREE_VERSION || HAS_CODES) && !isPlus && (
        <PillButton
          title={t(HAS_FREE_VERSION ? 'offer.take' : 'code.title')}
          onPress={() =>
            router.push(
              HAS_FREE_VERSION
                ? { pathname: '/plus', params: { reason: 'challenges' } }
                : '/code'
            )
          }
        />
      )}
    </>
  );
};
