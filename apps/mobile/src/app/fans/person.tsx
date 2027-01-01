// Another fan: their last selfie, and their whole wall once they agree

import React from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, TextLink } from '@/components/design/Buttons';
import { Text, View } from '@/components/design/native';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { OutlinedCard } from '@/components/design/Pieces';
import { Screen, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { BackButton } from '@/components/fans/FanPage';
import { Loading } from '@/components/fans/Message';
import { PostGrid } from '@/components/fans/PostGrid';
import { SafetyLinks } from '@/components/fans/SafetyLinks';
import { Icon, type IconName } from '@/components/ui/Icon';
import { useFanAction, useFanData, useFanPosts } from '@/hooks/useFans';
import { useWish } from '@/hooks/useWish';
import { t } from '@/i18n';
import { fansApi, type Person } from '@/services/cloud/fans';
import { useFlash } from '@/store/flash-store';

export default function PersonScreen() {
  return (
    <Screen background="pink" center={0.2} isWide>
      <PersonPage />
    </Screen>
  );
}

const PersonPage = () => {
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { top, width } = useStage();
  const { show, notice } = useNotice();
  useFlash(show);
  const wish = useWish(show);
  const { data: person, error, refetch } = useFanData<Person>(`/people/${id}`);
  const { posts, more, isPending, isFetchingNextPage } = useFanPosts(
    `/people/${id}/posts`,
    person !== undefined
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
              width={Math.min(width - 48, 420)}
              size={42}
              lines={[person?.username ?? t('fans.title')]}
            />
            {person ? (
              <About person={person} show={show} />
            ) : (
              <Loading error={error} onRetry={() => void refetch()} />
            )}
          </View>
        }
        footer={
          person && !isPending ? (
            <View style={styles.footer}>
              {person.access !== 'accepted' ? (
                <Locked name={person.username} />
              ) : (
                posts.length === 0 && (
                  <OutlinedCard>
                    <Text style={text.label}>{t('fans.noSelfie')}</Text>
                  </OutlinedCard>
                )
              )}
              <OutlinedCard style={styles.safety}>
                <SafetyLinks
                  target="profile_id"
                  id={person.id}
                  fan={person}
                  show={show}
                  onBlocked={router.back}
                />
              </OutlinedCard>
            </View>
          ) : null
        }
      />
      {notice}
    </View>
  );
};

const About = ({
  person,
  show,
}: {
  person: Person;
  show: (text: string) => void;
}) => {
  const { act, isRunning } = useFanAction(show);
  const { id, username, access } = person;
  return (
    <>
      <OutlinedCard style={styles.card}>
        {person.city && <Line icon="map-pin">{person.city}</Line>}
        {person.instagram && (
          <Line icon="instagram-logo">{person.instagram}</Line>
        )}
        {person.tiktok && <Line icon="tiktok-logo">{person.tiktok}</Line>}
        {person.facebook && <Line icon="facebook-logo">{person.facebook}</Line>}
        {/* A private wall says nothing of what it holds */}
        {(person.posts_count > 0 || access === 'accepted') && (
          <Line icon="star">
            {`${t('fans.selfies', { count: person.posts_count })}. ${t('fans.stars', { count: person.stars_count })}`}
          </Line>
        )}
        {access === 'none' ? (
          <PillButton
            title={t('fans.ask')}
            loading={isRunning}
            onPress={() => void act(() => fansApi.askAccess(id))}
          />
        ) : (
          <TextLink
            title={t(access === 'asked' ? 'fans.askCancel' : 'fans.stop')}
            onPress={() => void act(() => fansApi.leaveWall(id))}
          />
        )}
      </OutlinedCard>
      {person.asks_me && (
        <OutlinedCard style={styles.card}>
          <Text style={text.label}>
            {t('fans.asksYou', { name: username })}
          </Text>
          <PillButton
            title={t('fans.accept')}
            variant="green"
            disabled={isRunning}
            style={styles.round}
            onPress={() => void act(() => fansApi.acceptFan(id))}
          />
          <TextLink
            title={t('fans.refuse')}
            onPress={() => void act(() => fansApi.refuseFan(id))}
          />
        </OutlinedCard>
      )}
      {person.sees_me && (
        <OutlinedCard style={styles.safety}>
          <TextLink
            title={t('fans.closeWall')}
            onPress={() => void act(() => fansApi.refuseFan(id))}
          />
        </OutlinedCard>
      )}
    </>
  );
};

const Line = ({ icon, children }: { icon: IconName; children: string }) => (
  <View style={styles.line}>
    <Icon name={icon} size={22} weight="bold" color={palette.ink} />
    <Text style={styles.lineText}>{children}</Text>
  </View>
);

/** The dashed places say that there is more to see. */
const Locked = ({ name }: { name: string }) => (
  <>
    <View style={styles.places}>
      {[-3, 2, -2].map((tilt) => (
        <View
          key={tilt}
          style={[styles.place, { transform: [{ rotate: `${tilt}deg` }] }]}
        >
          <Icon name="lock" size={28} weight="bold" color={palette.blanc} />
        </View>
      ))}
    </View>
    <OutlinedCard>
      <Text style={[text.label, styles.center]}>
        {t('fans.locked', { name })}
      </Text>
    </OutlinedCard>
  </>
);

const styles = StyleSheet.create({
  card: {
    gap: 10,
  },
  center: {
    textAlign: 'center',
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
  line: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  lineText: {
    color: palette.ink,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
  },
  page: {
    flex: 1,
  },
  place: {
    alignItems: 'center',
    borderColor: palette.blanc,
    borderRadius: 12,
    borderStyle: 'dashed',
    borderWidth: 3,
    flex: 1,
    height: 120,
    justifyContent: 'center',
  },
  places: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 8,
  },
  round: {
    borderRadius: 999,
  },
  safety: {
    paddingVertical: 2,
  },
});
