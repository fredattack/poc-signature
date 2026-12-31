// One selfie of the feed

import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, TextLink } from '@/components/design/Buttons';
import { Dialog } from '@/components/design/Dialog';
import { Pressable, Text, View } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { OutlinedCard, Polaroid } from '@/components/design/Pieces';
import { useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { FanPage } from '@/components/fans/FanPage';
import { Loading } from '@/components/fans/Message';
import { PostPicture } from '@/components/fans/PostPicture';
import { groupName, PersonRow } from '@/components/fans/Rows';
import { SafetyLinks } from '@/components/fans/SafetyLinks';
import { useFanAction, useFanData } from '@/hooks/useFans';
import { useWish } from '@/hooks/useWish';
import { t } from '@/i18n';
import { fansApi, type Post } from '@/services/cloud/fans';
import { flash, useFlash } from '@/store/flash-store';

export default function PostScreen() {
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const { show, notice } = useNotice();
  useFlash(show);
  const { data, error, refetch } = useFanData<Post>(`/posts/${id}`);
  return (
    <FanPage
      background="sage"
      lines={[data?.star_name ?? t('fans.title')]}
      picture={data && <Picture post={data} />}
      over={notice}
    >
      {data ? (
        <Details post={data} show={show} />
      ) : (
        <Loading error={error} onRetry={() => void refetch()} />
      )}
    </FanPage>
  );
}

const Picture = ({ post }: { post: Post }) => {
  const { isLying, room, pictureWidth, height } = useStage();
  const shape = post.image_height / post.image_width;
  const tallest = isLying ? room - 130 : height * 0.42;
  const width = Math.min(isLying ? pictureWidth : 270, tallest / shape);
  return (
    <Polaroid
      imageWidth={width}
      imageHeight={width * shape}
      frame={8}
      tilt={-3}
      tape={palette.menthe}
    >
      <PostPicture post={post} width={width} height={width * shape} />
    </Polaroid>
  );
};

const Details = ({
  post,
  show,
}: {
  post: Post;
  show: (text: string) => void;
}) => {
  const router = useRouter();
  const { act, isRunning } = useFanAction(show);
  const wish = useWish(show);
  const [isLeaving, setIsLeaving] = useState(false);
  const { id, fan, status, star_group_id: starGroupId } = post;

  const withdraw = async () => {
    setIsLeaving(false);
    if (await act(() => fansApi.withdraw(id))) {
      flash(t('fans.withdrawn'));
      router.back();
    }
  };
  const openGroup = (groupId: string) =>
    router.push({ pathname: '/fans/group', params: { id: groupId } });

  return (
    <>
      {post.phrase && (
        <OutlinedCard>
          <Text style={styles.phrase}>{post.phrase}</Text>
        </OutlinedCard>
      )}
      {status !== 'visible' && (
        <OutlinedCard style={styles.state}>
          <Text style={text.label}>
            {t(status === 'pending' ? 'fans.checkingText' : 'fans.removedText')}
          </Text>
        </OutlinedCard>
      )}
      {!post.is_mine && <PersonRow fan={fan} text={post.city ?? fan.city} />}
      <View style={styles.chips}>
        {starGroupId && (
          <Chip title={post.star_name} onPress={() => openGroup(starGroupId)} />
        )}
        {post.groups.map((group) => (
          <Chip
            key={group.id}
            title={groupName(group)}
            onPress={() => openGroup(group.id)}
          />
        ))}
      </View>
      {status === 'visible' && (
        <PillButton
          title={
            post.claps_count > 0
              ? t('fans.claps', { count: post.claps_count })
              : t('fans.clap')
          }
          icon="bravo"
          variant={post.is_clapped ? 'green' : 'white'}
          style={styles.round}
          disabled={isRunning || post.is_mine}
          onPress={() => void act(() => fansApi.clap(id, !post.is_clapped))}
        />
      )}
      {post.is_mine ? (
        <>
          <TextLink
            title={t('fans.withdraw')}
            color={palette.ink}
            onPress={() => setIsLeaving(true)}
          />
          <Dialog
            isOpen={isLeaving}
            title={t('fans.withdrawTitle')}
            message={t('fans.withdrawText')}
            keep={t('fans.withdrawKeep')}
            onKeep={() => setIsLeaving(false)}
            leave={t('fans.withdraw')}
            onLeave={() => void withdraw()}
            onClose={() => setIsLeaving(false)}
          />
        </>
      ) : (
        <>
          <PillButton
            title={t(post.is_wished ? 'fans.wanted' : 'fans.want')}
            icon={post.is_wished ? 'check' : 'plus'}
            variant={post.is_wished ? 'white' : 'pink'}
            onPress={() => void wish(post)}
          />
          <OutlinedCard style={styles.safety}>
            <SafetyLinks
              target="post_id"
              id={id}
              fan={fan}
              show={show}
              onBlocked={router.back}
            />
          </OutlinedCard>
        </>
      )}
    </>
  );
};

const Chip = ({ title, onPress }: { title: string; onPress: () => void }) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
    accessibilityRole="button"
  >
    <Text style={styles.chipText} numberOfLines={1}>
      {title}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  chip: {
    backgroundColor: palette.jaune,
    borderColor: palette.ink,
    borderRadius: 999,
    borderWidth: 3,
    justifyContent: 'center',
    maxWidth: '100%',
    minHeight: 44,
    paddingHorizontal: 14,
  },
  chipText: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 15,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  phrase: {
    color: palette.ink,
    fontFamily: fonts.semibold,
    fontSize: 19,
    lineHeight: 26,
  },
  pressed: {
    opacity: 0.6,
  },
  round: {
    borderRadius: 999,
  },
  safety: {
    paddingVertical: 2,
  },
  state: {
    backgroundColor: palette.jauneClair,
  },
});
