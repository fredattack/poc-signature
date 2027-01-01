// A code opens one month of signIdol+

import React, { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton, RoundButton, TextLink } from '@/components/design/Buttons';
import { Field } from '@/components/design/Field';
import { Logo } from '@/components/design/Logo';
import { Mascot } from '@/components/design/Mascot';
import {
  KEYBOARD_LIFT,
  KeyboardAvoidingView,
  ScrollView,
  Text,
  View,
} from '@/components/design/native';
import { OutlinedText } from '@/components/design/OutlinedText';
import { Sticker, TopBar } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { text } from '@/components/design/text';
import { PlusGains } from '@/components/plus/PlusGains';
import { Ticket } from '@/components/plus/Ticket';
import { HAS_CODES } from '@/constants/app';
import { formatDate, t, type TranslationKey } from '@/i18n';
import { codeErrorKey, tidyCode } from '@/lib/plus-code';
import { type Start, useBackButton, useGoOn, useGoTo } from '@/lib/navigation';
import { api, ApiError, isCloudAvailable } from '@/services/cloud/api';
import { useAccountStore } from '@/store/account-store';
import { useFansStore } from '@/store/fans-store';
import { usePlusStore } from '@/store/plus-store';

export default function CodeScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const account = useAccountStore((state) => state.account);
  const isPlus = usePlusStore((state) => state.isPlus);
  const [isAccepted, setIsAccepted] = useState(false);

  // A link must not open what this build does not have
  if (!isCloudAvailable || !(HAS_CODES || from === 'given')) {
    return <Redirect href="/" />;
  }
  if (isPlus && (isAccepted || from === 'given')) {
    return (
      <Screen background="yellow" center={0.34}>
        <Accepted />
      </Screen>
    );
  }
  return (
    <Screen background={palette.sauge200}>
      {!account ? (
        <AccountFirst />
      ) : isPlus ? (
        <AlreadyPlus />
      ) : (
        <CodeForm onAccepted={() => setIsAccepted(true)} />
      )}
    </Screen>
  );
}

const useLeave = () => {
  const router = useRouter();
  const goTo = useGoTo();
  const leave = useCallback(
    () => (router.canGoBack() ? router.back() : goTo('settings')),
    [goTo, router]
  );
  useBackButton(leave);
  return leave;
};

const BackButton = ({ onPress }: { onPress: () => void }) => (
  <RoundButton icon="chevron-left" label={t('common.back')} onPress={onPress} />
);

/** Codes that cannot be right, whatever the network does. */
const REFUSALS: TranslationKey[] = ['code.unknown', 'code.used'];

const CodeForm = ({ onAccepted }: { onAccepted: () => void }) => {
  const { width, bottom, isLying, pictureWidth, room } = useStage();
  const leave = useLeave();
  const queries = useQueryClient();
  const [code, setCode] = useState('');
  const [error, setError] = useState<TranslationKey | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const isRefused = error !== null && REFUSALS.includes(error);

  const check = async () => {
    if (!code || isChecking) {
      return;
    }
    setIsChecking(true);
    setError(null);
    try {
      const { plusUntil } = await api.redeemCode(code);
      onAccepted();
      usePlusStore.getState().keep(plusUntil);
      // The fans open too
      void useFansStore.getState().load();
      void queries.invalidateQueries();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 'already_plus') {
        // Opened on another phone: this page then says so
        void useAccountStore.getState().sync();
      }
      setError(codeErrorKey(failure));
    } finally {
      setIsChecking(false);
    }
  };

  const field = (
    <View>
      <Field
        label={t('code.label')}
        isBig
        placeholder={t('code.example')}
        value={code}
        onChangeText={(typed) => {
          setCode(tidyCode(typed));
          setError(null);
        }}
        onSubmitEditing={() => void check()}
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect={false}
        spellCheck={false}
        maxLength={20}
        returnKeyType="done"
        style={[
          styles.code,
          !code && styles.example,
          isRefused && styles.refused,
        ]}
      />
      <Text
        style={[styles.help, error && styles.error]}
        accessibilityLiveRegion="polite"
      >
        {t(error ?? 'code.hint')}
      </Text>
    </View>
  );
  const button = (
    <PillButton
      title={t(
        error && !isRefused && error !== 'code.already'
          ? 'account.retry'
          : 'code.check'
      )}
      onPress={() => void check()}
      disabled={!code}
      loading={isChecking}
    />
  );
  if (isLying) {
    return (
      <SideBySide
        followsKeyboard
        corner={<BackButton onPress={leave} />}
        sheet={palette.creme}
        picture={<Mascot size={Math.min(260, room - 30, pictureWidth)} />}
      >
        <View style={styles.head}>
          <Text
            style={[text.title, styles.title]}
            accessibilityRole="header"
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {t('code.title')}
          </Text>
          <Logo height={34} hasPlus />
        </View>
        {field}
        {button}
      </SideBySide>
    );
  }
  return (
    <KeyboardAvoidingView behavior={KEYBOARD_LIFT} style={styles.page}>
      <TopBar>
        <BackButton onPress={leave} />
        <OutlinedText width={width - 136} size={34} lines={[t('code.title')]} />
        <View style={styles.balance} />
      </TopBar>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottom, width },
        ]}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={false}
      >
        <View style={styles.star}>
          <Mascot size={132} />
        </View>
        <Ticket width={width - 48}>{field}</Ticket>
        <View style={styles.button}>{button}</View>
        <View style={styles.gains}>
          <Text style={styles.gainsTitle}>{t('code.gains')}</Text>
          <PlusGains color={palette.ink} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const Accepted = () => {
  const { width, bottom, isLying, pictureWidth, textWidth } = useStage();
  const { from, next = 'star' } = useLocalSearchParams<{
    from?: string;
    next?: Start;
  }>();
  const leave = useLeave();
  const goOn = useGoOn();
  const until = usePlusStore((state) => state.until);

  const title = (
    <OutlinedText
      width={isLying ? textWidth : width - 48}
      size={isLying ? 42 : 48}
      lines={[t('code.done1'), { text: t('code.done2'), color: palette.jaune }]}
    />
  );
  const ticket = (
    <View>
      <Ticket width={isLying ? Math.min(342, pictureWidth) : width - 48}>
        <Text style={styles.until}>{t('code.until')}</Text>
        <Text style={styles.date} numberOfLines={1} adjustsFontSizeToFit>
          {until && formatDate(until)}
        </Text>
      </Ticket>
      <Animated.View entering={ZoomIn.springify()} style={styles.stamp}>
        <Sticker
          tilt={-6}
          size={24}
          background={palette.rose}
          color={palette.blanc}
        >
          {t('code.stamp')}
        </Sticker>
      </Animated.View>
    </View>
  );
  const actions = (
    <>
      <Text style={styles.after}>{t('code.where')}</Text>
      <Text style={styles.after}>{t('code.after')}</Text>
      <PillButton
        title={t(next === 'blank' ? 'home.withoutPhoto' : 'code.selfie')}
        icon={next === 'blank' ? 'signature' : 'camera'}
        onPress={() => goOn(next)}
      />
      <TextLink
        title={t(from ? 'code.toSettings' : 'common.back')}
        onPress={leave}
      />
    </>
  );
  if (isLying) {
    return (
      <SideBySide corner={<BackButton onPress={leave} />} picture={ticket}>
        {title}
        {actions}
      </SideBySide>
    );
  }
  return (
    <>
      <TopBar>
        <BackButton onPress={leave} />
      </TopBar>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          styles.accepted,
          { paddingBottom: bottom, width },
        ]}
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={false}
      >
        {title}
        <Mascot size={150} />
        {ticket}
        <View style={styles.actions}>{actions}</View>
      </ScrollView>
    </>
  );
};

const AccountFirst = () => {
  const router = useRouter();
  const open = (mode?: 'login') =>
    router.replace({
      pathname: '/account',
      params: { next: 'code', ...(mode && { mode }) },
    });
  return (
    <Message title={t('code.account')} message={t('code.accountText')}>
      <PillButton title={t('account.register')} onPress={() => open()} />
      <TextLink
        title={t('account.alreadyMember')}
        onPress={() => open('login')}
      />
    </Message>
  );
};

const AlreadyPlus = () => {
  const goTo = useGoTo();
  return (
    <Message title={t('code.already')} message={t('code.alreadyText')}>
      <PillButton
        title={t('code.toSettings')}
        onPress={() => goTo('settings')}
      />
    </Message>
  );
};

const Message = ({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  children: React.ReactNode;
}) => {
  const { width, bottom, isLying, pictureWidth, room } = useStage();
  const leave = useLeave();
  const back = <BackButton onPress={leave} />;
  const align = !isLying && styles.centered;
  const texts = (
    <>
      <Text style={[text.title, align]} accessibilityRole="header">
        {title}
      </Text>
      <Text style={[text.body, align]}>{message}</Text>
      {children}
    </>
  );
  if (isLying) {
    return (
      <SideBySide
        corner={back}
        picture={<Mascot size={Math.min(260, room - 30, pictureWidth)} />}
      >
        {texts}
      </SideBySide>
    );
  }
  return (
    <>
      <TopBar>{back}</TopBar>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          styles.message,
          { paddingBottom: bottom, width },
        ]}
        alwaysBounceVertical={false}
      >
        <View style={styles.messageStar}>
          <Mascot size={190} />
        </View>
        {texts}
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  accepted: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 0,
  },
  actions: {
    alignSelf: 'stretch',
    gap: 14,
    marginTop: 20,
  },
  after: {
    color: palette.ink,
    fontFamily: fonts.semibold,
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
  },
  /** As wide as the button to go back, so that the title is in the middle. */
  balance: {
    width: 48,
  },
  button: {
    marginTop: 20,
  },
  centered: {
    textAlign: 'center',
  },
  code: {
    fontFamily: fonts.displayBlack,
    fontSize: 24,
    height: 62,
    letterSpacing: 1.5,
    paddingHorizontal: 8,
    textAlign: 'center',
  },
  content: {
    alignSelf: 'center',
    paddingHorizontal: 24,
  },
  date: {
    color: palette.ink,
    fontFamily: fonts.displayBlack,
    fontSize: 30,
    letterSpacing: -1.2,
    lineHeight: 36,
    textAlign: 'center',
  },
  error: {
    color: palette.brique,
    fontFamily: fonts.semibold,
  },
  example: {
    fontSize: 20,
  },
  gains: {
    gap: 9,
    marginTop: 24,
    paddingHorizontal: 20,
  },
  gainsTitle: {
    color: palette.ink,
    fontFamily: fonts.displayBlack,
    fontSize: 19,
    letterSpacing: -0.4,
    lineHeight: 23,
    marginBottom: 3,
  },
  head: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  help: {
    color: palette.sauge800,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 20,
    marginTop: 8,
    minHeight: 40,
    textAlign: 'center',
  },
  message: {
    gap: 14,
    paddingTop: 40,
  },
  messageStar: {
    alignItems: 'center',
  },
  page: {
    flex: 1,
  },
  refused: {
    backgroundColor: '#F9E9E2',
    borderColor: palette.brique,
  },
  stamp: {
    position: 'absolute',
    right: -8,
    top: -36,
  },
  star: {
    alignItems: 'center',
    marginBottom: -8,
    zIndex: 1,
  },
  title: {
    flexShrink: 1,
    fontSize: 30,
    lineHeight: 34,
  },
  until: {
    color: palette.sauge800,
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 21,
    textAlign: 'center',
  },
});
