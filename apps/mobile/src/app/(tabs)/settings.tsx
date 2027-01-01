import React, { useState } from 'react';
import { Linking, StyleSheet } from 'react-native';
import { Pressable, ScrollView, Text, View } from '@/components/design/native';
import { useRouter } from 'expo-router';
import * as Application from 'expo-application';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, TextLink } from '@/components/design/Buttons';
import { Dialog } from '@/components/design/Dialog';
import { useBarSpace, useSideBar } from '@/components/design/FloatingBar';
import { Mascot } from '@/components/design/Mascot';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { OutlinedCard } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { Icon, type IconName } from '@/components/ui/Icon';
import {
  GUEST_KEEP_DAYS,
  HAS_CODES,
  HAS_REAL_ADS,
  legalUrl,
  SOCIAL_NAMES,
  SUPPORT_EMAIL,
} from '@/constants/app';
import { formatDay, LANGUAGE_NAMES, t, tCount } from '@/i18n';
import { daysLeft } from '@/lib/guest';
import { type Account, isCloudAvailable } from '@/services/cloud/api';
import { useIsFree } from '@/lib/free-version';
import { changeConsent, useConsentStore } from '@/services/ads/consent';
import { useAccountStore } from '@/store/account-store';
import { useCanErase, useFanAction } from '@/hooks/useFans';
import { useHasFans } from '@/hooks/useHasFans';
import { fansApi } from '@/services/cloud/fans';
import { useLanguageStore } from '@/store/language-store';
import { usePlusStore } from '@/store/plus-store';
import { useActiveSignatures } from '@/store/signatures-store';

export default function SettingsScreen() {
  const side = useSideBar();
  return (
    <Screen background={palette.sauge200} side={side}>
      <Settings />
    </Screen>
  );
}

const Settings = () => {
  const router = useRouter();
  const { width, top, isLying, textWidth, pictureWidth } = useStage();
  const { height: barSpace } = useBarSpace();
  const account = useAccountStore((state) => state.account);
  const language = useLanguageStore((state) => state.language);
  const { isPlus, until } = usePlusStore();
  const isFree = useIsFree();
  const hasFans = useHasFans();
  const canChangeAds = useConsentStore((state) => state.canChange);
  const { show, notice } = useNotice();
  const [isLeaving, setIsLeaving] = useState(false);
  const canErase = useCanErase();
  const { act, isRunning } = useFanAction(show);
  const [isErasing, setIsErasing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const open = (url: string | null, notOpened = t('common.soon')) => {
    if (url) {
      Linking.openURL(url).catch(() => show(notOpened));
    } else {
      show(notOpened);
    }
  };

  /** Without a mail app, the address is shown instead. */
  const write = () =>
    SUPPORT_EMAIL ? open(`mailto:${SUPPORT_EMAIL}`, SUPPORT_EMAIL) : open(null);

  const logOut = async () => {
    setIsLeaving(false);
    setIsLoggingOut(true);
    try {
      const left = await useAccountStore.getState().logout();
      if (left > 0) {
        show(tCount('account.left', left));
      }
    } finally {
      setIsLoggingOut(false);
    }
  };

  const eraseFans = async () => {
    setIsErasing(false);
    if (await act(() => fansApi.erase())) {
      show(t('fans.erased'));
    }
  };

  const title = (
    <OutlinedText
      width={isLying ? textWidth : width - 48}
      size={44}
      align={isLying ? 'left' : 'center'}
      lines={[t('settings.title')]}
    />
  );
  const card =
    isCloudAvailable &&
    (account ? <AccountCard {...account} /> : <GuestCard />);
  const rows = (
    <>
      <View style={styles.rows}>
        {isPlus && until && (
          <Row
            icon="star"
            title={t('code.given')}
            value={formatDay(new Date(until))}
            onPress={() =>
              router.push({ pathname: '/code', params: { from: 'given' } })
            }
          />
        )}
        {HAS_CODES && isCloudAvailable && (
          <Row
            icon="ticket"
            title={t('code.title')}
            onPress={() =>
              router.push({ pathname: '/code', params: { from: 'settings' } })
            }
          />
        )}
        <Row
          icon="globe"
          title={t('settings.language')}
          value={LANGUAGE_NAMES[language]}
          onPress={() => router.push('/language')}
        />
        <Row
          icon="sparkle"
          title={t('settings.training')}
          onPress={() => router.push('/training')}
        />
        {hasFans && (
          <Row
            icon="users"
            title={t('fans.profile')}
            onPress={() => router.push('/fans/profile')}
          />
        )}
        <Row icon="envelope" title={t('settings.write')} onPress={write} />
        <Row
          icon="lock"
          title={t('settings.privacy')}
          onPress={() => open(legalUrl('privacy', language))}
        />
        <Row
          icon="info"
          title={t('settings.terms')}
          onPress={() => open(legalUrl('terms', language))}
        />
        {isFree && canChangeAds && (
          <Row
            icon="info"
            title={t('ads.label')}
            onPress={() =>
              HAS_REAL_ADS ? void changeConsent() : router.push('/ad-choice')
            }
          />
        )}
        {account && (
          <>
            <Row
              icon="sign-out"
              title={t('account.logout')}
              onPress={() => setIsLeaving(true)}
              disabled={isLoggingOut}
            />
            {canErase && (
              <Row
                icon="users"
                title={t('fans.erase')}
                color={palette.brique}
                onPress={() => setIsErasing(true)}
                disabled={isRunning}
              />
            )}
            <Row
              icon="trash"
              title={t('account.delete')}
              color={palette.brique}
              onPress={() => router.push('/delete-account')}
            />
          </>
        )}
      </View>
      <Text style={styles.foot}>
        {t(hasFans ? 'fans.private' : 'settings.private')}
      </Text>
      <Text style={styles.foot}>
        {t('settings.version', {
          version: `${Application.nativeApplicationVersion} (${Application.nativeBuildVersion})`,
        })}
      </Text>
    </>
  );

  return (
    <View style={styles.page}>
      {isLying ? (
        <SideBySide
          picture={
            card ? (
              <View style={{ width: pictureWidth + 24 }}>{card}</View>
            ) : (
              <Mascot size={260} />
            )
          }
        >
          {title}
          {rows}
        </SideBySide>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { width },
            { paddingBottom: barSpace + 20, paddingTop: top },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {title}
          {card}
          {rows}
        </ScrollView>
      )}
      {notice}
      <Dialog
        isOpen={isLeaving}
        title={t('account.logoutTitle')}
        message={t('account.logoutText')}
        keep={t('account.stay')}
        onKeep={() => setIsLeaving(false)}
        leave={t('account.confirmLogout')}
        onLeave={() => void logOut()}
        isLeavingHarmless
        onClose={() => setIsLeaving(false)}
      />
      <Dialog
        isOpen={isErasing}
        title={t('fans.eraseTitle')}
        message={t('fans.eraseText')}
        keep={t('fans.eraseKeep')}
        onKeep={() => setIsErasing(false)}
        leave={t('fans.erase')}
        onLeave={() => void eraseFans()}
        onClose={() => setIsErasing(false)}
      />
    </View>
  );
};

/** Without an account: what is at stake, and how to open one. */
const GuestCard = () => {
  const { isLying } = useStage();
  const router = useRouter();
  const provisional = useActiveSignatures().find(({ keepUntil }) => keepUntil);
  const open = (mode?: 'login') =>
    router.push({
      pathname: '/account',
      params: {
        next: 'settings',
        ...(mode && { mode }),
        ...(provisional && { reason: 'save' }),
      },
    });
  return (
    <OutlinedCard style={styles.card}>
      <View style={styles.guest}>
        <Mascot size={isLying ? 84 : 116} />
        <Text style={[styles.cardTitle, styles.fill]}>
          {t(provisional ? 'account.guestTitle' : 'account.cardTitle')}
        </Text>
      </View>
      <Text style={text.body}>
        {provisional?.keepUntil
          ? tCount(
              'account.guestText',
              daysLeft(provisional.keepUntil, new Date())
            )
          : t('account.cardText', { count: GUEST_KEEP_DAYS })}
      </Text>
      <PillButton title={t('account.register')} onPress={() => open()} />
      <TextLink
        title={t('account.alreadyMember')}
        onPress={() => open('login')}
      />
    </OutlinedCard>
  );
};

const SYNC_TEXTS = {
  idle: 'account.synced',
  syncing: 'account.syncing',
  failed: 'account.syncFailed',
} as const;

const AccountCard = ({ email, provider }: Account) => {
  const syncState = useAccountStore((state) => state.syncState);
  const hasFailed = syncState === 'failed';
  return (
    <OutlinedCard style={styles.card}>
      <Text style={styles.cardTitle}>{t('account.title')}</Text>
      {(email ?? provider) && (
        <Text style={text.body} numberOfLines={1}>
          {email ??
            (provider &&
              t('account.openedWith', { name: SOCIAL_NAMES[provider] }))}
        </Text>
      )}
      <View style={styles.sync} accessibilityLiveRegion="polite">
        <Icon
          name={hasFailed ? 'offline' : 'cloud-check'}
          size={24}
          weight="bold"
          color={palette.ink}
        />
        <Text style={[text.body, styles.fill]}>{t(SYNC_TEXTS[syncState])}</Text>
      </View>
      {hasFailed && (
        <PillButton
          title={t('account.retry')}
          variant="small"
          onPress={() => void useAccountStore.getState().sync()}
        />
      )}
    </OutlinedCard>
  );
};

const Row = ({
  icon,
  title,
  value,
  color = palette.ink,
  disabled = false,
  onPress,
}: {
  icon: IconName;
  title: string;
  /** What is chosen now. */
  value?: string;
  color?: string;
  disabled?: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [
      styles.row,
      (pressed || disabled) && styles.rowPressed,
    ]}
    accessibilityRole="button"
    accessibilityState={{ disabled }}
  >
    <Icon name={icon} size={24} weight="bold" color={color} />
    <Text style={[styles.rowText, { color }]}>{title}</Text>
    {value && <Text style={styles.rowValue}>{value}</Text>}
    <Icon name="chevron-right" size={20} weight="bold" color={color} />
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    gap: 10,
  },
  cardTitle: {
    color: palette.ink,
    fontFamily: fonts.displayBlack,
    fontSize: 24,
    letterSpacing: -0.7,
    lineHeight: 27,
  },
  content: {
    alignSelf: 'center',
    gap: 14,
    paddingHorizontal: 24,
  },
  fill: {
    flex: 1,
  },
  foot: {
    color: palette.ink,
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  guest: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginVertical: -8,
  },
  page: {
    flex: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    minHeight: 54,
    paddingHorizontal: 18,
  },
  rowPressed: {
    opacity: 0.5,
  },
  rowText: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 16,
  },
  rowValue: {
    color: palette.ink,
    fontFamily: fonts.semibold,
    fontSize: 15,
  },
  rows: {
    backgroundColor: palette.creme,
    borderRadius: 24,
    paddingVertical: 4,
  },
  sync: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
});
