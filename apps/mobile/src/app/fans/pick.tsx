// Choose which of one's own selfies fills a cell of the bingo

import React from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { palette } from '@signature/ui/theme';
import { PillButton, TextLink } from '@/components/design/Buttons';
import { View } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { Screen, useStage } from '@/components/design/Screen';
import { BackButton } from '@/components/fans/FanPage';
import { Loading, Message } from '@/components/fans/Message';
import { PostGrid } from '@/components/fans/PostGrid';
import { useFanAction, useFanData, useFanPosts } from '@/hooks/useFans';
import { t } from '@/i18n';
import { useStart } from '@/lib/navigation';
import { type Challenge, fansApi } from '@/services/cloud/fans';

export default function PickScreen() {
  return (
    <Screen background={palette.jaune} isWide>
      <Pick />
    </Screen>
  );
}

const Pick = () => {
  const { id = '', position = '0' } = useLocalSearchParams<{
    id?: string;
    position?: string;
  }>();
  const place = Number(position);
  const router = useRouter();
  const start = useStart();
  const { top } = useStage();
  const { show, notice } = useNotice();
  const { act } = useFanAction(show);
  const { data: challenge } = useFanData<Challenge>(`/challenges/${id}`);
  const { posts, more, error, isPending, refetch } = useFanPosts(
    `/groups/${challenge?.group_id}/posts?mine=1`,
    challenge !== undefined
  );
  const cell = challenge?.cells[place];

  const change = async (action: () => Promise<unknown>) => {
    if (await act(action)) {
      router.back();
    }
  };

  return (
    <View style={styles.page}>
      <PostGrid
        posts={posts}
        onEnd={more}
        onPress={(post) =>
          void change(() => fansApi.fillCell(id, place, post.id))
        }
        header={
          <View style={[styles.header, { paddingTop: top }]}>
            <BackButton onPress={router.back} />
            <OutlinedText
              width={300}
              size={36}
              align="left"
              lines={[
                t('fans.pick'),
                {
                  text: cell ? t(`fans.${cell.key}`) : ' ',
                  color: palette.jauneClair,
                },
              ]}
            />
            {cell?.post && (
              <TextLink
                title={t('fans.clear')}
                onPress={() => void change(() => fansApi.clearCell(id, place))}
              />
            )}
          </View>
        }
        footer={
          posts.length > 0 ? null : isPending || error ? (
            <Loading error={error} onRetry={() => void refetch()} />
          ) : (
            <Message
              action={
                <PillButton
                  title={t('gallery.selfie')}
                  icon="camera"
                  onPress={() => start('star')}
                />
              }
            >
              {t('fans.pickEmpty', { name: challenge?.group_name ?? '' })}
            </Message>
          )
        }
      />
      {notice}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    alignItems: 'flex-start',
    gap: 10,
    paddingBottom: 18,
  },
  page: {
    flex: 1,
  },
});
