import React from 'react';
import { FanPage } from '@/components/fans/FanPage';
import { Rules } from '@/components/fans/Rules';
import { t } from '@/i18n';

export default function RulesScreen() {
  return (
    <FanPage lines={[t('fans.rules')]}>
      <Rules />
    </FanPage>
  );
}
