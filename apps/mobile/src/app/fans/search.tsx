// Find a fan by a pseudo or a code, and say who may see this wall

import React, { useDeferredValue, useState } from 'react';
import { StyleSheet } from 'react-native';
import { palette } from '@signature/ui/theme';
import { PillButton } from '@/components/design/Buttons';
import { Field } from '@/components/design/Field';
import { Text, View } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { text } from '@/components/design/text';
import { FanPage } from '@/components/fans/FanPage';
import { Loading, Message } from '@/components/fans/Message';
import { Heading, PersonRow } from '@/components/fans/Rows';
import { useFanAction, useFanData, useMe } from '@/hooks/useFans';
import { t } from '@/i18n';
import { invite } from '@/lib/invite';
import {
  type Access,
  type Fan,
  fansApi,
  type Person,
} from '@/services/cloud/fans';
import { useFlash } from '@/store/flash-store';

const MIN_LETTERS = 3;
const CODE = /^[a-z0-9]{8}$/i;

export default function SearchScreen() {
  const { show, notice } = useNotice();
  useFlash(show);
  const [words, setWords] = useState('');
  const query = useDeferredValue(words.trim());
  return (
    <FanPage
      background={palette.eau}
      lines={[t('fans.find1'), t('fans.find2')]}
      over={notice}
    >
      <Field
        label={t('fans.findField')}
        placeholder={t('fans.findField')}
        icon="search"
        value={words}
        onChangeText={setWords}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={60}
        returnKeyType="search"
      />
      {query.length >= MIN_LETTERS ? (
        <Results query={query} />
      ) : (
        <>
          <Text style={[text.label, styles.hint]}>{t('fans.findHint')}</Text>
          <Links show={show} />
        </>
      )}
    </FanPage>
  );
}

/** The networks where this fan has the same or another name. */
const accountsOf = ({ instagram, tiktok, facebook, city }: Person) =>
  [
    city,
    instagram && `Instagram ${instagram}`,
    tiktok && `TikTok ${tiktok}`,
    facebook && `Facebook ${facebook}`,
  ]
    .filter(Boolean)
    .join(', ');

const Results = ({ query }: { query: string }) => {
  const isCode = CODE.test(query);
  const names = useFanData<Person[]>(`/people?q=${encodeURIComponent(query)}`);
  // Most codes are only names: a refusal means nobody
  const byCode = useFanData<Person>(`/people/by-code/${query}`, isCode);
  if (!names.data || (isCode && byCode.isPending)) {
    return <Loading error={names.error} onRetry={() => void names.refetch()} />;
  }
  const found = [
    ...(isCode && byCode.data ? [byCode.data] : []),
    ...names.data.filter(({ id }) => id !== byCode.data?.id),
  ];
  return found.length > 0 ? (
    found.map((person) => (
      <PersonRow key={person.id} fan={person} text={accountsOf(person)} />
    ))
  ) : (
    <Message>{t('fans.findNone')}</Message>
  );
};

const Links = ({ show }: { show: (text: string) => void }) => {
  const { me } = useMe();
  const { act, isRunning } = useFanAction(show);
  const { data, error, refetch } = useFanData<Access>('/access');
  if (!data) {
    return <Loading error={error} onRetry={() => void refetch()} />;
  }
  return (
    <>
      {data.requests.length > 0 && (
        <>
          <Heading>{t('fans.requests')}</Heading>
          {data.requests.map((fan) => (
            <PersonRow key={fan.id} fan={fan}>
              <View style={styles.answers}>
                <PillButton
                  title={t('fans.accept')}
                  variant="green"
                  disabled={isRunning}
                  onPress={() => void act(() => fansApi.acceptFan(fan.id))}
                  style={styles.answer}
                />
                <PillButton
                  title={t('fans.refuse')}
                  variant="white"
                  disabled={isRunning}
                  onPress={() => void act(() => fansApi.refuseFan(fan.id))}
                  style={styles.answer}
                />
              </View>
            </PersonRow>
          ))}
        </>
      )}
      {me && (
        <PillButton
          title={t('fans.invite')}
          icon="send"
          variant="white"
          onPress={() => void invite(me.invite_code)}
        />
      )}
      <Fans title={t('fans.walls')} fans={data.walls} />
      <Fans title={t('fans.viewers')} fans={data.viewers} />
      <Fans title={t('fans.asked')} fans={data.asked} />
    </>
  );
};

const Fans = ({ title, fans }: { title: string; fans: Fan[] }) =>
  fans.length > 0 && (
    <>
      <Heading>{title}</Heading>
      {fans.map((fan) => (
        <PersonRow key={fan.id} fan={fan} />
      ))}
    </>
  );

const styles = StyleSheet.create({
  answer: {
    borderRadius: 999,
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 8,
  },
  answers: {
    flexDirection: 'row',
    gap: 10,
  },
  hint: {
    textAlign: 'center',
  },
});
