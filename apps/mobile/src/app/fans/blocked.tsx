import React from 'react';
import { palette } from '@signature/ui/theme';
import { PillButton } from '@/components/design/Buttons';
import { useNotice } from '@/components/design/Notice';
import { FanPage } from '@/components/fans/FanPage';
import { Loading, Message } from '@/components/fans/Message';
import { CardRow } from '@/components/fans/Rows';
import { useFanAction, useFanData } from '@/hooks/useFans';
import { t } from '@/i18n';
import { type Fan, fansApi } from '@/services/cloud/fans';

export default function BlockedScreen() {
  const { show, notice } = useNotice();
  const { act, isRunning } = useFanAction(show);
  const { data, error, refetch } = useFanData<Fan[]>('/blocks');
  return (
    <FanPage lines={[t('fans.blockedList')]} over={notice}>
      {!data ? (
        <Loading error={error} onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <Message>{t('fans.blockedNone')}</Message>
      ) : (
        data.map(({ id, username }) => (
          <CardRow
            key={id}
            icon="user"
            tint={palette.briqueClair}
            title={username}
          >
            <PillButton
              title={t('fans.unblock')}
              variant="small"
              disabled={isRunning}
              onPress={() => void act(() => fansApi.unblock(id))}
            />
          </CardRow>
        ))
      )}
    </FanPage>
  );
}
