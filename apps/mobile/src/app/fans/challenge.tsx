import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useNotice } from '@/components/design/Notice';
import { ChallengeBoard } from '@/components/fans/ChallengeBoard';
import { FanPage } from '@/components/fans/FanPage';
import { t } from '@/i18n';

export default function ChallengeScreen() {
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const { show, notice } = useNotice();
  return (
    <FanPage background="yellow" lines={[t('fans.bingo')]} over={notice}>
      <ChallengeBoard id={id} show={show} />
    </FanPage>
  );
}
