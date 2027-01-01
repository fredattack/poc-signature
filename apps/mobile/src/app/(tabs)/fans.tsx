// The Fans tab: what the others publish, the groups, the challenges

import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, RoundButton } from '@/components/design/Buttons';
import { useBarSpace, useSideBar } from '@/components/design/FloatingBar';
import { ScrollView, Text, View } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { Segments } from '@/components/design/Pieces';
import { Screen, useStage } from '@/components/design/Screen';
import { Challenges } from '@/components/fans/Challenges';
import { Groups } from '@/components/fans/Groups';
import { Loading, Message } from '@/components/fans/Message';
import { PostGrid } from '@/components/fans/PostGrid';
import { useFanPosts, useMe } from '@/hooks/useFans';
import { useWish } from '@/hooks/useWish';
import { t } from '@/i18n';
import { useStart } from '@/lib/navigation';
import type { MyFan } from '@/services/cloud/fans';
import { useAccountStore } from '@/store/account-store';
import { useFlash } from '@/store/flash-store';

type Part = 'feed' | 'groups' | 'challenges';

export default function FansScreen() {
  const side = useSideBar();
  return (
    <Screen background={palette.eau} isWide side={side}>
      <Fans />
    </Screen>
  );
}

const Fans = () => {
  const { show, notice } = useNotice();
  useFlash(show);
  const [part, setPart] = useState<Part>('feed');
  const hasAccount = useAccountStore(({ account }) => account !== null);
  const { me, hasNone, error, isPending, refetch } = useMe();

  if (!hasAccount || hasNone) {
    return <Entrance hasAccount={hasAccount} />;
  }
  if (!me || me.is_suspended) {
    return (
      <Page header={<Header />}>
        {me ? (
          <Suspended />
        ) : (
          <Loading
            error={isPending ? undefined : error}
            onRetry={() => void refetch()}
          />
        )}
      </Page>
    );
  }
  const header = <Header me={me} part={part} onPart={setPart} />;
  return (
    <View style={styles.page}>
      {part === 'feed' ? (
        <Feed header={header} show={show} />
      ) : (
        <Page header={header}>
          {part === 'groups' ? (
            <Groups show={show} />
          ) : (
            <Challenges show={show} />
          )}
        </Page>
      )}
      {notice}
    </View>
  );
};

/** A part of the tab that is not a list of selfies. */
const Page = ({
  header,
  children,
}: {
  header: React.ReactNode;
  children: React.ReactNode;
}) => {
  const { left, right, isLying } = useStage();
  const { height: barSpace } = useBarSpace();
  return (
    <ScrollView
      contentContainerStyle={{
        paddingBottom: barSpace + 30,
        paddingLeft: isLying ? left : 20,
        paddingRight: isLying ? right : 20,
      }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {header}
      <View style={styles.content}>{children}</View>
    </ScrollView>
  );
};

const Header = ({
  me,
  part,
  onPart,
}: {
  me?: MyFan;
  part?: Part;
  onPart?: (part: Part) => void;
}) => {
  const router = useRouter();
  const { top } = useStage();
  const requests = me?.pending_requests ?? 0;
  return (
    <View style={[styles.header, { paddingTop: top }]}>
      <View style={styles.line}>
        <OutlinedText
          width={220}
          size={44}
          align="left"
          tilt={-3}
          lines={[t('fans.title')]}
        />
        {me && (
          <View style={styles.buttons}>
            {me.unread_notices > 0 && (
              <View>
                <RoundButton
                  icon="info"
                  label={t('fans.decisions')}
                  background={palette.blanc}
                  onPress={() => router.push('/fans/notices')}
                  style={styles.round}
                />
                <Badge count={me.unread_notices} />
              </View>
            )}
            <View>
              <RoundButton
                icon="search"
                label={
                  requests > 0
                    ? t('fans.requestsWait', { count: requests })
                    : t('fans.search')
                }
                background={palette.blanc}
                onPress={() => router.push('/fans/search')}
                style={styles.round}
              />
              {requests > 0 && <Badge count={requests} />}
            </View>
          </View>
        )}
      </View>
      {part && onPart && (
        <View style={styles.segments}>
          <Segments<Part>
            options={[
              { value: 'feed', label: t('fans.feed') },
              { value: 'groups', label: t('fans.groups') },
              { value: 'challenges', label: t('fans.challenges') },
            ]}
            value={part}
            onChange={onPart}
          />
        </View>
      )}
    </View>
  );
};

const Badge = ({ count }: { count: number }) => (
  <View
    style={styles.badge}
    pointerEvents="none"
    accessible={false}
    importantForAccessibility="no-hide-descendants"
  >
    <Text style={styles.badgeText}>{count > 9 ? '9+' : count}</Text>
  </View>
);

const Feed = ({
  header,
  show,
}: {
  header: React.ReactElement;
  show: (text: string) => void;
}) => {
  const start = useStart();
  const wish = useWish(show);
  const {
    posts,
    more,
    error,
    isPending,
    isFetchingNextPage,
    isRefetching,
    refetch,
  } = useFanPosts('/posts');
  const isEmpty = posts.length === 0;
  return (
    <PostGrid
      hasBar
      header={header}
      posts={posts}
      onEnd={more}
      onWish={(post) => void wish(post)}
      onRefresh={() => void refetch()}
      isRefreshing={isRefetching && !isFetchingNextPage}
      isLoadingMore={isFetchingNextPage}
      footer={
        !isEmpty ? null : isPending || error ? (
          <Loading error={error} onRetry={() => void refetch()} />
        ) : (
          <Message
            title={t('fans.empty')}
            action={
              <PillButton
                title={t('gallery.selfie')}
                icon="camera"
                onPress={() => start('star')}
              />
            }
          >
            {t('fans.emptyText')}
          </Message>
        )
      }
    />
  );
};

/** What the tab is for, before a name is chosen. */
const Entrance = ({ hasAccount }: { hasAccount: boolean }) => {
  const router = useRouter();
  return (
    <Page header={<Header />}>
      <Message
        title={`${t('fans.enter1')} ${t('fans.enter2')}`}
        action={
          <PillButton
            title={t(hasAccount ? 'fans.enterStart' : 'account.register')}
            onPress={() =>
              hasAccount
                ? router.push('/fans/join')
                : router.push({
                    pathname: '/account',
                    params: { next: 'fans' },
                  })
            }
          />
        }
      >
        {hasAccount
          ? t('fans.enterText')
          : `${t('fans.enterText')} ${t('fans.enterAccount')}`}
      </Message>
    </Page>
  );
};

const Suspended = () => {
  const router = useRouter();
  return (
    <Message
      title={t('fans.suspended')}
      action={
        <PillButton
          title={t('fans.decisions')}
          variant="white"
          onPress={() => router.push('/fans/notices')}
        />
      }
    >
      {t('fans.suspendedText')}
    </Message>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    backgroundColor: palette.ink,
    borderRadius: 999,
    height: 24,
    justifyContent: 'center',
    minWidth: 24,
    paddingHorizontal: 5,
    position: 'absolute',
    right: -7,
    top: -7,
  },
  badgeText: {
    color: palette.blanc,
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  content: {
    alignSelf: 'center',
    gap: 12,
    maxWidth: 560,
    width: '100%',
  },
  header: {
    gap: 14,
    paddingBottom: 18,
  },
  line: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  page: {
    flex: 1,
  },
  round: {
    borderColor: palette.ink,
    borderWidth: 3,
  },
  segments: {
    borderColor: palette.ink,
    borderRadius: 999,
    borderWidth: 3,
    maxWidth: 440,
  },
});
