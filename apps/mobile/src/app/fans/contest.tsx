// The prize of a bingo and its official rules, to accept before playing

import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PillButton } from '@/components/design/Buttons';
import { Text } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { OutlinedCard } from '@/components/design/Pieces';
import { text } from '@/components/design/text';
import { inMyLanguage } from '@/components/fans/ChallengeBoard';
import { FanPage } from '@/components/fans/FanPage';
import { Loading } from '@/components/fans/Message';
import { PlusOnly } from '@/components/fans/PlusOnly';
import { Heading } from '@/components/fans/Rows';
import { useFanAction, useFanData } from '@/hooks/useFans';
import { t } from '@/i18n';
import { type Challenge, fansApi } from '@/services/cloud/fans';

export default function ContestScreen() {
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { show, notice } = useNotice();
  const { act, isRunning } = useFanAction(show);
  const { data, error, refetch } = useFanData<Challenge>(`/challenges/${id}`);

  const accept = async () => {
    if (await act(() => fansApi.play(id))) {
      router.back();
    }
  };

  return (
    <FanPage background="yellow" lines={[t('fans.prize')]} over={notice}>
      {data?.prize && data.rules ? (
        <>
          <OutlinedCard>
            <Text style={text.title}>{inMyLanguage(data.prize)}</Text>
            <Text style={text.label}>{data.group_name}</Text>
          </OutlinedCard>
          <OutlinedCard>
            <Heading>{t('fans.official')}</Heading>
            <Text style={text.body}>{inMyLanguage(data.rules)}</Text>
            <Text style={text.label}>{t('fans.stores')}</Text>
          </OutlinedCard>
          {!data.is_allowed ? (
            <Text style={text.label}>{t('fans.adults')}</Text>
          ) : (
            data.state === null &&
            data.is_open &&
            (data.needs_plus ? (
              <PlusOnly />
            ) : (
              <PillButton
                title={t('fans.officialAccept')}
                isBig
                loading={isRunning}
                onPress={() => void accept()}
              />
            ))
          )}
        </>
      ) : (
        <Loading error={error} onRetry={() => void refetch()} />
      )}
    </FanPage>
  );
}
