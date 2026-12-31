// What the other fans know of this one, and who sees the selfies

import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { palette } from '@signature/ui/theme';
import { PillButton, RoundButton, TextLink } from '@/components/design/Buttons';
import { Field } from '@/components/design/Field';
import { Text, View } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { OutlinedCard, Segments } from '@/components/design/Pieces';
import { text } from '@/components/design/text';
import { FanPage } from '@/components/fans/FanPage';
import { Loading } from '@/components/fans/Message';
import { CardRow, Heading } from '@/components/fans/Rows';
import { errorText, useFanAction, useFanData, useMe } from '@/hooks/useFans';
import { t } from '@/i18n';
import { invite } from '@/lib/invite';
import { ApiError } from '@/services/cloud/api';
import { fansApi, type MyFan, type Wish } from '@/services/cloud/fans';

export default function ProfileScreen() {
  const { show, notice } = useNotice();
  const { me, hasNone, error, isPending, refetch } = useMe();
  if (hasNone) {
    return <Redirect href="/fans/join" />;
  }
  return (
    <FanPage lines={[me?.username ?? t('fans.profile')]} over={notice}>
      {me ? (
        <Profile me={me} show={show} />
      ) : (
        <Loading
          error={isPending ? undefined : error}
          onRetry={() => void refetch()}
        />
      )}
    </FanPage>
  );
}

interface PartProps {
  me: MyFan;
  show: (text: string) => void;
}

const Profile = ({ me, show }: PartProps) => {
  const router = useRouter();
  return (
    <>
      {!me.is_suspended && (
        <>
          <Privacy me={me} show={show} />
          <Code me={me} show={show} />
          <Wishes show={show} />
          <Names me={me} show={show} />
        </>
      )}
      <CardRow
        icon="info"
        title={t('fans.decisions')}
        onPress={() => router.push('/fans/notices')}
      />
      {!me.is_suspended && (
        <CardRow
          icon="lock"
          title={t('fans.blockedList')}
          onPress={() => router.push('/fans/blocked')}
        />
      )}
      <CardRow
        icon="star"
        title={t('fans.rules')}
        onPress={() => router.push('/fans/rules')}
      />
    </>
  );
};

const Privacy = ({ me, show }: PartProps) => {
  const { act } = useFanAction(show);
  if (me.is_minor) {
    return (
      <OutlinedCard>
        <Text style={text.label}>{t('fans.minor')}</Text>
      </OutlinedCard>
    );
  }
  return (
    <OutlinedCard style={styles.card}>
      <Text style={text.label}>{t('fans.whoSees')}</Text>
      <Segments<MyFan['audience']>
        background={palette.sauge100}
        options={[
          { value: 'everyone', label: t('fans.everyone') },
          { value: 'accepted', label: t('fans.acceptedOnly') },
        ]}
        value={me.audience}
        onChange={(audience) => void act(() => fansApi.updateMe({ audience }))}
      />
      <Text style={text.label}>{t('fans.findable')}</Text>
      <Segments<'yes' | 'no'>
        background={palette.sauge100}
        options={[
          { value: 'yes', label: t('fans.yes') },
          { value: 'no', label: t('fans.no') },
        ]}
        value={me.is_searchable ? 'yes' : 'no'}
        onChange={(answer) =>
          void act(() => fansApi.updateMe({ is_searchable: answer === 'yes' }))
        }
      />
    </OutlinedCard>
  );
};

const Code = ({ me, show }: PartProps) => {
  const { act } = useFanAction(show);
  return (
    <OutlinedCard style={styles.card}>
      <Heading>{t('fans.code', { code: me.invite_code })}</Heading>
      <Text style={text.body}>{t('fans.codeText')}</Text>
      <PillButton
        title={t('fans.invite')}
        icon="send"
        variant="small"
        onPress={() => void invite(me.invite_code)}
      />
      <TextLink
        title={t('fans.newCode')}
        color={palette.sauge800}
        onPress={() => void act(fansApi.renewCode)}
      />
    </OutlinedCard>
  );
};

/** The empty places of the wall. */
const Wishes = ({ show }: { show: (text: string) => void }) => {
  const { act } = useFanAction(show);
  const { data = [] } = useFanData<Wish[]>('/wishes');
  return (
    data.length > 0 && (
      <OutlinedCard style={styles.card}>
        <Heading>{t('fans.wishes')}</Heading>
        {data.map(({ id, star_name: star, city }) => (
          <View key={id} style={styles.wish}>
            <View style={styles.fill}>
              <Text style={text.label}>{star}</Text>
              {city && (
                <Text style={text.small}>{t('fans.seenIn', { city })}</Text>
              )}
            </View>
            <RoundButton
              icon="x"
              label={t('fans.forget', { star })}
              onPress={() => void act(() => fansApi.forgetWish(id))}
            />
          </View>
        ))}
      </OutlinedCard>
    )
  );
};

const Names = ({ me, show }: PartProps) => {
  const { act, isRunning } = useFanAction(show);
  const [city, setCity] = useState(me.city ?? '');
  const [instagram, setInstagram] = useState(me.instagram ?? '');
  const [tiktok, setTiktok] = useState(me.tiktok ?? '');
  const [facebook, setFacebook] = useState(me.facebook ?? '');

  const save = async () => {
    const isSaved = await act(
      () =>
        fansApi.updateMe({
          city: city.trim() || null,
          instagram: instagram.trim() || null,
          tiktok: tiktok.trim() || null,
          facebook: facebook.trim() || null,
        }),
      (problem) =>
        problem instanceof ApiError && problem.fields.length > 0
          ? t('fans.wrong')
          : errorText(problem)
    );
    if (isSaved) {
      show(t('fans.saved'));
    }
  };
  const name = {
    autoCapitalize: 'none',
    autoCorrect: false,
    maxLength: 80,
  } as const;

  return (
    <OutlinedCard style={styles.card}>
      <Field
        label={t('fans.city')}
        value={city}
        onChangeText={setCity}
        maxLength={80}
      />
      <Text style={text.label}>{t('fans.networks')}</Text>
      <Text style={text.small}>{t('fans.networksHint')}</Text>
      <Field
        label="Instagram"
        placeholder="Instagram"
        icon="instagram-logo"
        value={instagram}
        onChangeText={setInstagram}
        {...name}
      />
      <Field
        label="TikTok"
        placeholder="TikTok"
        icon="tiktok-logo"
        value={tiktok}
        onChangeText={setTiktok}
        {...name}
      />
      <Field
        label="Facebook"
        placeholder="Facebook"
        icon="facebook-logo"
        value={facebook}
        onChangeText={setFacebook}
        {...name}
      />
      <PillButton
        title={t('fans.save')}
        loading={isRunning}
        onPress={() => void save()}
      />
    </OutlinedCard>
  );
};

const styles = StyleSheet.create({
  card: {
    gap: 10,
  },
  fill: {
    flex: 1,
  },
  wish: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});
