// The only step after the signature. The autograph is already on the wall:
// nothing here saves it. Sharing it out of the app comes later, from the wall.

import React, { useCallback, useEffect, useState } from 'react';
import { AppState, StyleSheet } from 'react-native';
import {
  KeyboardAvoidingView,
  Pressable,
  Text,
  View,
} from '@/components/design/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { Signature } from '@signature/shared/types';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, RoundButton, TextLink } from '@/components/design/Buttons';
import { Field } from '@/components/design/Field';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { Polaroid, polaroidRoom, Sticker } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { Autograph } from '@/components/signature/Autograph';
import { Icon } from '@/components/ui/Icon';
import { MEMORY_LENGTH } from '@/constants/app';
import { useFanData } from '@/hooks/useFans';
import { useLocation } from '@/hooks/useLocation';
import { useTrialEnd } from '@/hooks/useTrialEnd';
import { t, tCount } from '@/i18n';
import { isWallFull } from '@/lib/free-version';
import { daysLeft } from '@/lib/guest';
import { useBackButton, useGoTo } from '@/lib/navigation';
import { pictureSize } from '@/lib/strokes';
import type { Group, GroupLists } from '@/services/cloud/fans';
import { ApiError } from '@/services/cloud/api';
import { type Publish, usePublish } from '@/services/publishing';
import { flash } from '@/store/flash-store';
import { useFreeStore } from '@/store/free-store';
import { useSignaturesStore } from '@/store/signatures-store';
import { type Drawing, useTrialStore } from '@/store/trial-store';

/** Height of the sheet, without the space below it. */
const SHEET = { trial: 190, account: 166, guest: 218, publish: 312 };
/** One field more in the sheet. */
const FIELD = 68;
/** Longest question that fits beside the place, and narrowest phone for it. */
const BESIDE = { letters: 20, width: 385 };
/** Title and label around the picture. */
const AROUND = 160;

export default function SignedScreen() {
  const { mode, signatureId } = useLocalSearchParams<{
    mode?: string;
    signatureId?: string;
  }>();
  const trial = useTrialStore((state) => state.drawing);
  const saved = useSignaturesStore((state) =>
    state.signatures.find(({ id }) => id === signatureId)
  );
  return (
    <Screen background="yellow" center={0.4}>
      {mode === 'trial'
        ? trial && <Trial drawing={trial} />
        : saved && <Signed key={saved.id} signature={saved} />}
    </Screen>
  );
}

const Trial = ({ drawing }: { drawing: Drawing }) => {
  const end = useTrialEnd();
  useBackButton(end);
  return (
    <Layout drawing={drawing} badge={t('training.badge')} sheet={SHEET.trial}>
      <Text style={[text.body, styles.trial]}>{t('signed.trialText')}</Text>
      <PillButton title={t('training.next')} onPress={end} isBig />
    </Layout>
  );
};

const Signed = ({ signature }: { signature: Signature }) => {
  const router = useRouter();
  const goTo = useGoTo();
  const { width } = useStage();
  const isStacked =
    t('who.title').length > BESIDE.letters || width < BESIDE.width;
  const { show, notice } = useNotice();
  const { requestLocation, isLoading } = useLocation();
  const updateSignature = useSignaturesStore((state) => state.updateSignature);
  const [name, setName] = useState(signature.celebrityName);
  const [memory, setMemory] = useState(signature.memory ?? '');
  const [isPublishing, setIsPublishing] = useState(false);
  const { id, keepUntil, location } = signature;
  const publish = usePublish();
  const event = useEventOf(location?.city, publish !== null && !keepUntil);
  const [isInEvent, setIsInEvent] = useState<boolean | null>(null);
  // Where the selfie was taken says enough; otherwise the fan does
  const joins = isInEvent ?? event?.isHere ?? false;

  const change = useCallback(
    async (updates: Partial<Signature>): Promise<boolean> => {
      try {
        await updateSignature(id, updates);
        return true;
      } catch {
        show(t('who.failed'));
        return false;
      }
    },
    [id, show, updateSignature]
  );

  /** What was typed is kept as soon as the field is left. */
  const keepTexts = useCallback(async (): Promise<boolean> => {
    const celebrityName = name.trim();
    const sentence = memory.trim() || undefined;
    return (
      (celebrityName === signature.celebrityName &&
        sentence === signature.memory) ||
      change({ celebrityName, memory: sentence })
    );
  }, [change, memory, name, signature.celebrityName, signature.memory]);

  // The phone may close the app while it is out of sight
  useEffect(() => {
    const { remove } = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        void keepTexts();
      }
    });
    return remove;
  }, [keepTexts]);

  const leave = useCallback(
    async (next: 'home' | 'gallery' | 'fans', message?: string) => {
      if (!(await keepTexts())) {
        return;
      }
      if (message) {
        flash(message);
      }
      if (isWallFull() && !useFreeStore.getState().isPlusOffered) {
        router.replace({ pathname: '/plus', params: { reason: 'full' } });
      } else {
        goTo(next);
      }
    },
    [goTo, keepTexts, router]
  );
  const goHome = useCallback(() => void leave('home'), [leave]);
  useBackButton(goHome);

  const openAccount = async () => {
    if (await keepTexts()) {
      router.replace({
        pathname: '/account',
        params: { next: 'gallery', reason: 'save' },
      });
    }
  };

  const locate = async () => {
    if (location) {
      await change({ location: undefined });
      return;
    }
    const found = await requestLocation();
    if (found) {
      await change({ location: found });
    } else {
      show(t('who.placeFailed'));
    }
  };

  const send = async (toFans: Publish) => {
    if (!(await keepTexts())) {
      return;
    }
    if (!name.trim()) {
      show(t('who.title'));
      return;
    }
    setIsPublishing(true);
    try {
      const groupId = joins ? event?.group.id : undefined;
      const isPublished = await toFans(
        useSignaturesStore.getState().getById(id) ?? signature,
        groupId ? [groupId] : []
      );
      if (isPublished) {
        await leave('fans', t('fans.sent'));
      } else {
        router.push({
          pathname: '/fans/join',
          params: { signatureId: id, ...(groupId && { groupId }) },
        });
      }
    } catch (error) {
      show(
        error instanceof ApiError && error.fields.length > 0
          ? t('fans.wrong')
          : t('signed.publishFailed')
      );
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <Layout
      drawing={signature}
      status={
        keepUntil
          ? tCount('gallery.days', daysLeft(keepUntil, new Date()))
          : t('signed.onWall')
      }
      sheet={
        SHEET[keepUntil ? 'guest' : publish ? 'publish' : 'account'] +
        (isStacked ? FIELD : 0) +
        (event ? FIELD : 0)
      }
      onBack={goHome}
      over={notice}
    >
      <View style={isStacked ? styles.column : styles.row}>
        <Field
          label={t('who.title')}
          placeholder={t('who.title')}
          icon="star"
          value={name}
          onChangeText={setName}
          onBlur={() => void keepTexts()}
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={100}
          returnKeyType="done"
          containerStyle={!isStacked && styles.name}
        />
        <Pressable
          onPress={() => void locate()}
          disabled={isLoading}
          style={[
            styles.place,
            isStacked && styles.placeAlone,
            isLoading && styles.searching,
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            location
              ? t('who.removePlace', { place: location.city })
              : t('who.place')
          }
          accessibilityState={{ busy: isLoading, disabled: isLoading }}
        >
          <Icon
            name="map-pin"
            size={22}
            weight="bold"
            color={palette.sauge800}
          />
          <Text style={styles.placeText} numberOfLines={1}>
            {location?.city ?? t('who.place')}
          </Text>
        </Pressable>
      </View>
      {keepUntil ? (
        <>
          <PillButton
            title={t('gallery.keep')}
            onPress={() => void openAccount()}
            isBig
          />
          <TextLink
            title={t('common.later')}
            color={palette.sauge800}
            onPress={() => void leave('gallery')}
            style={styles.later}
          />
        </>
      ) : publish ? (
        <>
          <Field
            label={t('signed.memoryLabel')}
            placeholder={t('signed.memory')}
            isLabelHidden
            value={memory}
            onChangeText={setMemory}
            onBlur={() => void keepTexts()}
            maxLength={MEMORY_LENGTH}
            returnKeyType="done"
          />
          {event && (
            <EventChoice
              group={event.group}
              isChosen={joins}
              onChange={setIsInEvent}
            />
          )}
          <PillButton
            title={t('signed.publish')}
            icon="users"
            loading={isPublishing}
            isBig
            onPress={() => void send(publish)}
          />
          <View style={styles.answers}>
            <TextLink
              title={t('signed.keep')}
              color={palette.sauge800}
              onPress={() => void leave('gallery', t('fans.kept'))}
            />
            <Text style={styles.consent}>{t('signed.consent')}</Text>
          </View>
        </>
      ) : (
        <PillButton
          title={t('signed.seeWall')}
          icon="images"
          onPress={() => void leave('gallery')}
          isBig
        />
      )}
    </Layout>
  );
};

/** The event going on now, first the one of the city of the selfie. */
const useEventOf = (city: string | undefined, isAsked: boolean) => {
  const { data } = useFanData<GroupLists>('/groups', isAsked);
  const events = data?.events.filter(({ takes_posts }) => takes_posts) ?? [];
  const isHere = (group: Group) =>
    city !== undefined && group.city?.toLowerCase() === city.toLowerCase();
  const group = events.find(isHere) ?? (city ? undefined : events[0]);
  return group && { group, isHere: isHere(group) };
};

const EventChoice = ({
  group,
  isChosen,
  onChange,
}: {
  group: Group;
  isChosen: boolean;
  onChange: (isChosen: boolean) => void;
}) => (
  <Pressable
    onPress={() => onChange(!isChosen)}
    style={[styles.event, isChosen && styles.eventChosen]}
    accessibilityRole="checkbox"
    accessibilityState={{ checked: isChosen }}
    accessibilityLabel={t('fans.addTo', { name: group.name })}
  >
    <Icon name="ticket" size={22} weight="bold" color={palette.ink} />
    <Text style={[styles.placeText, styles.name]} numberOfLines={1}>
      {isChosen ? group.name : t('fans.addTo', { name: group.name })}
    </Text>
    {isChosen && (
      <Icon name="check" size={22} weight="bold" color={palette.ink} />
    )}
  </Pressable>
);

/** The signed picture, and what can be done under it. */
const Layout = ({
  drawing,
  status,
  badge,
  sheet,
  onBack,
  over,
  children,
}: {
  drawing: Drawing;
  /** Where the autograph is, under the picture. */
  status?: string;
  /** Stuck on the picture. */
  badge?: string;
  sheet: number;
  onBack?: () => void;
  over?: React.ReactNode;
  children: React.ReactNode;
}) => {
  const {
    width,
    height,
    top,
    bottom,
    left,
    isLying,
    textWidth,
    pictureWidth,
    room,
  } = useStage();
  const size = pictureSize(
    drawing,
    isLying ? pictureWidth : 264,
    isLying
      ? polaroidRoom(room)
      : polaroidRoom(height - top - bottom - AROUND - sheet, 8)
  );
  const title = (
    <OutlinedText
      width={isLying ? textWidth : width - 24}
      size={isLying ? 40 : 48}
      align={isLying ? 'left' : 'center'}
      style={!isLying && styles.title}
      lines={[t('signed.title')]}
    />
  );
  const corner = onBack && (
    <RoundButton
      icon="chevron-left"
      label={t('common.back')}
      onPress={onBack}
    />
  );
  const picture = (
    <View>
      <Polaroid
        imageWidth={size.width}
        imageHeight={size.height}
        frame={isLying ? 12 : 8}
        tilt={-3}
        tape={palette.menthe}
      >
        <Autograph drawing={drawing} size={size} />
      </Polaroid>
      {badge && (
        <Sticker
          style={styles.badge}
          size={20}
          background={palette.rose}
          color={palette.blanc}
          tilt={6}
        >
          {badge}
        </Sticker>
      )}
    </View>
  );
  const label = status && (
    <View style={[styles.status, isLying && styles.statusLying]}>
      <Icon name="check-circle" size={22} weight="bold" color={palette.ink} />
      <Text style={styles.statusText}>{status}</Text>
    </View>
  );

  if (isLying) {
    return (
      <KeyboardAvoidingView behavior="padding" style={styles.page}>
        <SideBySide corner={corner} picture={picture}>
          {title}
          {label}
          {children}
        </SideBySide>
        {over}
      </KeyboardAvoidingView>
    );
  }
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.page, { paddingTop: top + 10 }]}
    >
      {title}
      <View style={styles.middle}>
        <View style={styles.result}>
          {picture}
          {label}
        </View>
      </View>
      <View style={[styles.sheet, { paddingBottom: bottom + 4 }]}>
        {children}
      </View>
      {corner && (
        <View style={[styles.corner, { left: left + 12, top }]}>{corner}</View>
      )}
      {over}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  answers: {
    alignItems: 'center',
    marginTop: -8,
  },
  badge: {
    position: 'absolute',
    right: -18,
    top: 8,
  },
  column: {
    gap: 14,
  },
  consent: {
    color: palette.sauge800,
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 19,
    textAlign: 'center',
  },
  corner: {
    position: 'absolute',
  },
  event: {
    alignItems: 'center',
    borderColor: palette.ink,
    borderRadius: 18,
    borderWidth: 3,
    flexDirection: 'row',
    gap: 10,
    height: 54,
    paddingHorizontal: 14,
  },
  eventChosen: {
    backgroundColor: palette.jaune,
  },
  later: {
    alignSelf: 'center',
    marginBottom: -4,
    marginTop: -8,
  },
  /** With the keyboard, the picture goes behind the sheet, never on the title. */
  middle: {
    alignItems: 'center',
    flex: 1,
    paddingTop: 16,
  },
  name: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  place: {
    alignItems: 'center',
    backgroundColor: palette.sauge100,
    borderRadius: 16,
    flexDirection: 'row',
    gap: 8,
    height: 54,
    maxWidth: '42%',
    paddingHorizontal: 12,
  },
  placeAlone: {
    maxWidth: '100%',
    paddingHorizontal: 14,
  },
  placeText: {
    color: palette.ink,
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 16,
  },
  result: {
    alignItems: 'center',
    gap: 14,
    marginVertical: 'auto',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  searching: {
    opacity: 0.5,
  },
  sheet: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 4,
    gap: 14,
    marginBottom: -4,
    marginHorizontal: -4,
    paddingHorizontal: 24,
    paddingTop: 22,
  },
  status: {
    alignItems: 'center',
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderRadius: 999,
    borderWidth: 3,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  statusLying: {
    alignSelf: 'flex-start',
  },
  statusText: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 20,
  },
  title: {
    alignSelf: 'center',
  },
  trial: {
    color: palette.ink,
    fontFamily: fonts.semibold,
    fontSize: 18,
    lineHeight: 25,
    textAlign: 'center',
  },
});
