// Before the first visit: a name and a birth date. Before the first
// publication: the rules.

import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { palette } from '@signature/ui/theme';
import { PillButton } from '@/components/design/Buttons';
import { Field } from '@/components/design/Field';
import { Text, View } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { OutlinedCard } from '@/components/design/Pieces';
import { text } from '@/components/design/text';
import { FanPage } from '@/components/fans/FanPage';
import { Loading } from '@/components/fans/Message';
import { Rules } from '@/components/fans/Rules';
import { errorText, useFanAction, useMe } from '@/hooks/useFans';
import { t } from '@/i18n';
import { isYounger, MIN_AGE, readBirthDate, toDay } from '@/lib/birth-date';
import { useGoTo } from '@/lib/navigation';
import { ApiError } from '@/services/cloud/api';
import { fansApi, type MyFan, type Post } from '@/services/cloud/fans';
import { sentText, usePublish } from '@/services/publishing';
import { flash } from '@/store/flash-store';
import { useSignaturesStore } from '@/store/signatures-store';

const ADULT = 18;

export default function JoinScreen() {
  // The selfie that was about to be published, when there is one
  const { signatureId, groupId } = useLocalSearchParams<{
    signatureId?: string;
    groupId?: string;
  }>();
  const goTo = useGoTo();
  const { show, notice } = useNotice();
  const { me, hasNone, error, isPending, refetch } = useMe();

  if (!me && !hasNone) {
    return (
      <FanPage background="yellow" lines={[t('fans.title')]} over={notice}>
        <Loading
          error={isPending ? undefined : error}
          onRetry={() => void refetch()}
        />
      </FanPage>
    );
  }
  if (!me) {
    return (
      <NameForm
        show={show}
        notice={notice}
        onDone={() => !signatureId && goTo('fans')}
      />
    );
  }
  return (
    <RulesForm
      me={me}
      signatureId={signatureId}
      groupId={groupId}
      show={show}
      notice={notice}
    />
  );
}

const NameForm = ({
  show,
  notice,
  onDone,
}: {
  show: (text: string) => void;
  notice: React.ReactNode;
  onDone: () => void;
}) => {
  const { act, isRunning } = useFanAction(show);
  const [username, setUsername] = useState('');
  const [city, setCity] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const birth = readBirthDate(day, month, year);
  const isMinor = birth !== null && isYounger(birth, ADULT);

  const join = async () => {
    if (!birth) {
      show(t('fans.birthWrong'));
      return;
    }
    if (isYounger(birth, MIN_AGE)) {
      show(t('fans.tooYoung'));
      return;
    }
    const isDone = await act(
      () =>
        fansApi.join({
          username: username.trim().toLowerCase(),
          birth_date: toDay(birth),
          city: city.trim() || undefined,
        }),
      (problem) => {
        const fields = problem instanceof ApiError ? problem.fields : [];
        return fields.includes('username')
          ? t('fans.pseudoWrong')
          : fields.length > 0
            ? t('fans.wrong')
            : errorText(problem);
      }
    );
    if (isDone) {
      onDone();
    }
  };

  return (
    <FanPage background="yellow" lines={[t('fans.joinTitle')]} over={notice}>
      <OutlinedCard style={styles.card}>
        <Field
          label={t('fans.pseudo')}
          hint={t('fans.pseudoHint')}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={20}
        />
        <View style={styles.birth}>
          <Text style={text.label}>{t('fans.birth')}</Text>
          <View style={styles.dates}>
            <Field
              label={t('fans.day')}
              value={day}
              onChangeText={setDay}
              keyboardType="number-pad"
              maxLength={2}
              containerStyle={styles.short}
            />
            <Field
              label={t('fans.month')}
              value={month}
              onChangeText={setMonth}
              keyboardType="number-pad"
              maxLength={2}
              containerStyle={styles.short}
            />
            <Field
              label={t('fans.year')}
              value={year}
              onChangeText={setYear}
              keyboardType="number-pad"
              maxLength={4}
              containerStyle={styles.long}
            />
          </View>
          <Text style={text.small}>{t('fans.birthHint')}</Text>
        </View>
        {isMinor && <Text style={text.label}>{t('fans.minor')}</Text>}
        <Field
          label={t('fans.city')}
          value={city}
          onChangeText={setCity}
          maxLength={80}
        />
      </OutlinedCard>
      <PillButton
        title={t('training.next')}
        disabled={username.trim().length < 3}
        loading={isRunning}
        onPress={() => void join()}
      />
    </FanPage>
  );
};

const RulesForm = ({
  me,
  signatureId,
  groupId,
  show,
  notice,
}: {
  me: MyFan;
  signatureId?: string;
  groupId?: string;
  show: (text: string) => void;
  notice: React.ReactNode;
}) => {
  const goTo = useGoTo();
  const publish = usePublish();
  const { act, isRunning } = useFanAction(show);

  const accept = async () => {
    const signature =
      signatureId && useSignaturesStore.getState().getById(signatureId);
    const sent: { post?: Post | null } = {};
    const isDone = await act(
      async () => {
        await fansApi.acceptRules(me.rules_version);
        if (signature) {
          sent.post = await publish?.(signature, groupId ? [groupId] : []);
        }
      },
      (problem) =>
        problem instanceof ApiError && problem.fields.length > 0
          ? t('fans.wrong')
          : signature
            ? t('signed.publishFailed')
            : errorText(problem)
    );
    if (isDone) {
      if (sent.post) {
        flash(sentText(sent.post));
      }
      goTo('fans');
    }
  };

  return (
    <FanPage background="yellow" lines={[t('fans.rules')]} over={notice}>
      <Rules />
      <PillButton
        title={t('fans.rulesAccept')}
        isBig
        loading={isRunning}
        onPress={() => void accept()}
      />
    </FanPage>
  );
};

const styles = StyleSheet.create({
  birth: {
    gap: 4,
  },
  card: {
    backgroundColor: palette.creme,
    gap: 16,
  },
  dates: {
    flexDirection: 'row',
    gap: 10,
  },
  long: {
    flex: 1.5,
  },
  short: {
    flex: 1,
  },
});
