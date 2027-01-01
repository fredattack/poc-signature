// An event, a star, a city or a hashtag, and the selfies gathered there

import React from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton } from '@/components/design/Buttons';
import { Text, View } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { OutlinedCard, Sticker } from '@/components/design/Pieces';
import { Screen, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { BackButton } from '@/components/fans/FanPage';
import { Loading } from '@/components/fans/Message';
import { PostGrid } from '@/components/fans/PostGrid';
import { CardRow, groupName, Heading } from '@/components/fans/Rows';
import { SafetyLinks } from '@/components/fans/SafetyLinks';
import { useFanAction, useFanData, useFanPosts } from '@/hooks/useFans';
import { useWish } from '@/hooks/useWish';
import { formatDay, t } from '@/i18n';
import { useStart } from '@/lib/navigation';
import { fansApi, type GroupDetail } from '@/services/cloud/fans';
import { useFlash } from '@/store/flash-store';

export default function GroupScreen() {
  return (
    <Screen background={palette.indigo} isWide>
      <GroupPage />
    </Screen>
  );
}

const GroupPage = () => {
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { top, width } = useStage();
  const { show, notice } = useNotice();
  useFlash(show);
  const wish = useWish(show);
  const {
    data: group,
    error,
    refetch,
  } = useFanData<GroupDetail>(`/groups/${id}`);
  const { posts, more, isPending, isFetchingNextPage } = useFanPosts(
    `/groups/${id}/posts`,
    group !== undefined
  );

  return (
    <View style={styles.page}>
      <PostGrid
        posts={posts}
        onEnd={more}
        isLoadingMore={isFetchingNextPage}
        onWish={(post) => void wish(post)}
        header={
          <View style={[styles.header, { paddingTop: top }]}>
            <BackButton onPress={router.back} />
            <OutlinedText
              width={Math.min(width - 48, 460)}
              size={42}
              lines={[group ? groupName(group) : t('fans.groups')]}
            />
            {group ? (
              <About group={group} show={show} />
            ) : (
              <Loading error={error} onRetry={() => void refetch()} />
            )}
          </View>
        }
        footer={
          group && !isPending ? (
            <View style={styles.footer}>
              {posts.length === 0 && (
                <OutlinedCard>
                  <Text style={[text.label, styles.center]}>
                    {t('fans.noSelfie')}
                  </Text>
                </OutlinedCard>
              )}
              {group.kind === 'tag' && (
                <OutlinedCard style={styles.safety}>
                  <SafetyLinks target="group_id" id={group.id} show={show} />
                </OutlinedCard>
              )}
            </View>
          ) : null
        }
      />
      {notice}
    </View>
  );
};

/** The days of an event, as "18 June, 20 June". */
const daysOf = ({ starts_on: from, ends_on: to }: GroupDetail) =>
  [...new Set([from, to])]
    .flatMap((day) => (day ? [formatDay(new Date(`${day}T12:00:00`))] : []))
    .join(', ');

const About = ({
  group,
  show,
}: {
  group: GroupDetail;
  show: (text: string) => void;
}) => {
  const router = useRouter();
  const start = useStart();
  const { act, isRunning } = useFanAction(show);
  const { id, kind, challenge_id: challengeId } = group;
  const isEvent = kind === 'event';
  const facts = [
    group.city,
    isEvent && daysOf(group),
    t('fans.selfies', { count: group.posts_count }),
  ].filter(Boolean);

  return (
    <>
      <View style={styles.facts}>
        {isEvent && group.takes_posts && (
          <Sticker
            size={15}
            tilt={-3}
            background={palette.rose}
            color={palette.blanc}
          >
            {t('fans.live')}
          </Sticker>
        )}
        <Text style={styles.factsText}>{facts.join(', ')}</Text>
      </View>
      {isEvent && group.takes_posts && (
        <PillButton
          title={t('fans.gotIt')}
          icon="camera"
          isBig
          onPress={() => start('star')}
        />
      )}
      {challengeId && (
        <CardRow
          icon="ticket"
          tint={palette.jaune}
          title={t('fans.bingo')}
          text={t('fans.line')}
          onPress={() =>
            router.push({
              pathname: '/fans/challenge',
              params: { id: challengeId },
            })
          }
        />
      )}
      <List
        title={t('fans.signing')}
        rows={group.signing_now.map((star) => ({
          name: star.star_name,
          text: t('fans.selfies', { count: star.posts_count }),
        }))}
      />
      <List
        title={t('fans.seenAt')}
        rows={group.cities.map((city) => ({
          name: city.name,
          text: t('fans.selfies', { count: city.posts_count }),
        }))}
      />
      <List
        title={t('fans.top')}
        rows={group.top_fans.map(({ fan, is_me, stars_count }) => ({
          name: is_me ? t('fans.me') : fan.username,
          text: t('fans.stars', { count: stars_count }),
        }))}
      />
      <PillButton
        title={t(group.is_member ? 'fans.unfollow' : 'fans.follow')}
        icon={group.is_member ? 'check' : 'plus'}
        variant="white"
        loading={isRunning}
        onPress={() => void act(() => fansApi.follow(id, !group.is_member))}
      />
    </>
  );
};

const List = ({
  title,
  rows,
}: {
  title: string;
  rows: { name: string; text: string }[];
}) =>
  rows.length > 0 && (
    <OutlinedCard style={styles.list}>
      <Heading>{title}</Heading>
      {rows.map(({ name, text: detail }) => (
        <View key={name} style={styles.row}>
          <Text style={[text.label, styles.fill]}>{name}</Text>
          <Text style={text.small}>{detail}</Text>
        </View>
      ))}
    </OutlinedCard>
  );

const styles = StyleSheet.create({
  center: {
    textAlign: 'center',
  },
  facts: {
    alignItems: 'center',
    gap: 8,
  },
  factsText: {
    color: palette.blanc,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
  },
  fill: {
    flex: 1,
  },
  footer: {
    alignSelf: 'center',
    gap: 14,
    maxWidth: 560,
    width: '100%',
  },
  header: {
    alignSelf: 'center',
    gap: 14,
    maxWidth: 560,
    paddingBottom: 18,
    width: '100%',
  },
  list: {
    gap: 6,
  },
  page: {
    flex: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    minHeight: 32,
  },
  safety: {
    paddingVertical: 2,
  },
});
