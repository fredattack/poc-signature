import React from 'react';
import { useRouter } from 'expo-router';
import { palette } from '@signature/ui/theme';
import { useFanData } from '@/hooks/useFans';
import { t } from '@/i18n';
import type { GroupLists } from '@/services/cloud/fans';
import { ChallengeBoard } from './ChallengeBoard';
import { Loading, Message } from './Message';
import { CardRow } from './Rows';

/** The bingo of the next event at once, and the others below. */
export const Challenges = ({ show }: { show: (text: string) => void }) => {
  const router = useRouter();
  const { data, error, refetch } = useFanData<GroupLists>('/groups');
  if (!data) {
    return <Loading error={error} onRetry={() => void refetch()} />;
  }
  const games = data.events.filter(({ challenge_id }) => challenge_id);
  const [first, ...others] = [
    ...games.filter(({ takes_posts }) => takes_posts),
    ...games.filter(({ takes_posts }) => !takes_posts),
  ];
  if (!first?.challenge_id) {
    return (
      <Message title={t('fans.noChallenge')}>
        {t('fans.noChallengeText')}
      </Message>
    );
  }
  return (
    <>
      <CardRow
        icon="map-pin"
        tint={palette.menthe}
        title={first.name}
        text={first.city}
        onPress={() =>
          router.push({ pathname: '/fans/group', params: { id: first.id } })
        }
      />
      <ChallengeBoard id={first.challenge_id} show={show} />
      {others.map(
        ({ id, name, city, challenge_id }) =>
          challenge_id && (
            <CardRow
              key={id}
              icon="ticket"
              tint={palette.jaune}
              title={name}
              text={city}
              onPress={() =>
                router.push({
                  pathname: '/fans/challenge',
                  params: { id: challenge_id },
                })
              }
            />
          )
      )}
    </>
  );
};
