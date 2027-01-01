// What was decided about this fan and why, with a way to contest it

import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { palette } from '@signature/ui/theme';
import { PillButton, TextLink } from '@/components/design/Buttons';
import { Field } from '@/components/design/Field';
import { Text } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { OutlinedCard } from '@/components/design/Pieces';
import { text } from '@/components/design/text';
import { FanPage } from '@/components/fans/FanPage';
import { Loading, Message } from '@/components/fans/Message';
import { REASON_KEYS } from '@/components/fans/reasons';
import { useFanAction, useFanData } from '@/hooks/useFans';
import { formatDate, t } from '@/i18n';
import { type FanNotice, fansApi } from '@/services/cloud/fans';

export default function NoticesScreen() {
  const { show, notice } = useNotice();
  const { data, error, refetch } = useFanData<FanNotice[]>('/notices');
  return (
    <FanPage lines={[t('fans.decisions')]} over={notice}>
      {!data ? (
        <Loading error={error} onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <Message>{t('fans.decisionsNone')}</Message>
      ) : (
        data.map((item) => <Decision key={item.id} item={item} show={show} />)
      )}
    </FanPage>
  );
}

const Decision = ({
  item,
  show,
}: {
  item: FanNotice;
  show: (text: string) => void;
}) => {
  const { act, isRunning } = useFanAction(show);
  const [isWriting, setIsWriting] = useState(false);
  const [why, setWhy] = useState('');

  const contest = async () => {
    if (await act(() => fansApi.contest(item.id, why.trim()))) {
      setIsWriting(false);
      show(t('fans.contested'));
    }
  };

  return (
    <OutlinedCard style={[styles.card, !item.is_read && styles.isNew]}>
      <Text style={text.label}>
        {t(`fans.notice${capital(item.kind)}`, { subject: item.subject ?? '' })}
      </Text>
      {item.reason && (
        <Text style={text.body}>
          {t('fans.reason', { reason: t(REASON_KEYS[item.reason]) })}
        </Text>
      )}
      <Text style={text.small}>{formatDate(item.created_at)}</Text>
      {item.is_contested ? (
        <Text style={text.label}>{t('fans.contested')}</Text>
      ) : isWriting ? (
        <>
          <Field
            label={t('fans.contestWhy')}
            value={why}
            onChangeText={setWhy}
            maxLength={500}
          />
          <PillButton
            title={t('fans.reportSend')}
            disabled={why.trim() === ''}
            loading={isRunning}
            onPress={() => void contest()}
          />
        </>
      ) : (
        item.can_be_contested && (
          <TextLink
            title={t('fans.contest')}
            onPress={() => setIsWriting(true)}
          />
        )
      )}
    </OutlinedCard>
  );
};

const capital = <Word extends string>(word: Word) =>
  (word.charAt(0).toUpperCase() + word.slice(1)) as Capitalize<Word>;

const styles = StyleSheet.create({
  card: {
    gap: 6,
  },
  isNew: {
    backgroundColor: palette.jauneClair,
  },
});
