import React, { useDeferredValue, useState } from 'react';
import { useRouter } from 'expo-router';
import { PillButton } from '@/components/design/Buttons';
import { Field } from '@/components/design/Field';
import { useFanAction, useFanData } from '@/hooks/useFans';
import { t } from '@/i18n';
import { ApiError } from '@/services/cloud/api';
import { fansApi, type Group, type GroupLists } from '@/services/cloud/fans';
import { Loading, Message } from './Message';
import { GroupRow, Heading } from './Rows';

/** Letters and digits only, as the server accepts them. */
const tagOf = (words: string) => words.replace(/[^\p{L}\p{N}]/gu, '');
const TAG = { min: 3, max: 40 };

/** Events, stars, cities and hashtags. */
export const Groups = ({ show }: { show: (text: string) => void }) => {
  const [words, setWords] = useState('');
  const query = useDeferredValue(words.trim());
  return (
    <>
      <Field
        label={t('fans.groupSearch')}
        placeholder={t('fans.groupSearch')}
        icon="search"
        value={words}
        onChangeText={setWords}
        autoCorrect={false}
        maxLength={60}
        returnKeyType="search"
      />
      {query ? <Found query={query} show={show} /> : <Lists />}
    </>
  );
};

const Lists = () => {
  const { data, error, refetch } = useFanData<GroupLists>('/groups');
  if (!data) {
    return <Loading error={error} onRetry={() => void refetch()} />;
  }
  const { events, mine, popular } = data;
  if (events.length + mine.length + popular.length === 0) {
    return <Message>{t('fans.noGroups')}</Message>;
  }
  return (
    <>
      <Rows title={t('fans.events')} groups={events} />
      <Rows title={t('fans.mine')} groups={mine} />
      <Rows title={t('fans.popular')} groups={popular} />
    </>
  );
};

const Rows = ({ title, groups }: { title: string; groups: Group[] }) =>
  groups.length > 0 && (
    <>
      <Heading>{title}</Heading>
      {groups.map((group) => (
        <GroupRow key={group.id} group={group} />
      ))}
    </>
  );

const Found = ({
  query,
  show,
}: {
  query: string;
  show: (text: string) => void;
}) => {
  const router = useRouter();
  const { act, isRunning } = useFanAction(show);
  const { data, error, refetch } = useFanData<{ found?: Group[] }>(
    `/groups?q=${encodeURIComponent(query)}`
  );
  const tag = tagOf(query);
  const found = data?.found ?? [];
  const canCreate =
    tag.length >= TAG.min &&
    tag.length <= TAG.max &&
    !found.some(
      ({ kind, name }) =>
        kind === 'tag' && name.toLowerCase() === tag.toLowerCase()
    );

  const create = () =>
    act(
      async () => {
        const { id } = await fansApi.createTag(tag);
        router.push({ pathname: '/fans/group', params: { id } });
      },
      (problem) =>
        problem instanceof ApiError && [404, 422].includes(problem.status)
          ? t('fans.createFailed')
          : t('account.failed')
    );

  if (!data) {
    return <Loading error={error} onRetry={() => void refetch()} />;
  }
  return (
    <>
      {found.map((group) => (
        <GroupRow key={group.id} group={group} />
      ))}
      {found.length === 0 && !canCreate && (
        <Message>{t('fans.noGroup')}</Message>
      )}
      {canCreate && (
        <PillButton
          title={t('fans.create', { name: tag })}
          variant="white"
          icon="plus"
          loading={isRunning}
          onPress={() => void create()}
        />
      )}
    </>
  );
};
