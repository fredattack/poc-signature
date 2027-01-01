import React from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { palette } from '@signature/ui/theme';
import type { BackdropName } from '@/components/design/Backdrop';
import { RoundButton } from '@/components/design/Buttons';
import {
  KEYBOARD_LIFT,
  KeyboardAvoidingView,
  ScrollView,
  View,
} from '@/components/design/native';
import { OutlinedText } from '@/components/design/OutlinedText';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { t } from '@/i18n';

interface FanPageProps {
  lines: string[];
  background?: BackdropName | (string & NonNullable<unknown>);
  /** Under the title, or beside it when the phone is held sideways. */
  picture?: React.ReactNode;
  onBack?: () => void;
  over?: React.ReactNode;
  children: React.ReactNode;
}

/** A page opened from the Fans tab: a way back, a title, and the rest. */
export const FanPage = ({
  background = palette.sauge200,
  ...props
}: FanPageProps) => (
  <Screen background={background}>
    <Content {...props} />
  </Screen>
);

const Content = ({
  lines,
  picture,
  onBack,
  over,
  children,
}: Omit<FanPageProps, 'background'>) => {
  const router = useRouter();
  const { width, top, bottom, isLying, pictureWidth } = useStage();
  const back = <BackButton onPress={onBack ?? router.back} />;
  const title = (
    <OutlinedText
      width={isLying ? pictureWidth : width - 48}
      size={42}
      lines={lines}
    />
  );
  return (
    <KeyboardAvoidingView behavior={KEYBOARD_LIFT} style={styles.page}>
      {isLying ? (
        <SideBySide
          corner={back}
          followsKeyboard
          picture={
            <View style={styles.beside}>
              {title}
              {picture}
            </View>
          }
        >
          {children}
        </SideBySide>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={[
              styles.content,
              { paddingBottom: bottom + 20, paddingTop: top + 48 },
            ]}
            automaticallyAdjustKeyboardInsets
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {title}
            {picture && <View style={styles.picture}>{picture}</View>}
            {children}
          </ScrollView>
          <View style={[styles.back, { top }]}>{back}</View>
        </>
      )}
      {over}
    </KeyboardAvoidingView>
  );
};

/** On white, to be seen over anything that scrolls below. */
export const BackButton = ({ onPress }: { onPress: () => void }) => (
  <RoundButton
    icon="chevron-left"
    label={t('common.back')}
    onPress={onPress}
    background={palette.blanc}
    style={styles.outlined}
  />
);

const styles = StyleSheet.create({
  back: {
    left: 14,
    position: 'absolute',
  },
  beside: {
    alignItems: 'center',
    gap: 12,
  },
  content: {
    flexGrow: 1,
    gap: 14,
    paddingHorizontal: 24,
  },
  outlined: {
    borderColor: palette.ink,
    borderWidth: 3,
  },
  page: {
    flex: 1,
  },
  picture: {
    alignItems: 'center',
  },
});
