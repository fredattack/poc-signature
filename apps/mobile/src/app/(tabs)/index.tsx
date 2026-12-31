// Home: the big button

import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '@/components/design/native';
import { useRouter } from 'expo-router';
import { fonts, palette } from '@signature/ui/theme';
import { PillButton } from '@/components/design/Buttons';
import { useBarSpace } from '@/components/design/FloatingBar';
import { Mascot } from '@/components/design/Mascot';
import { OutlinedText } from '@/components/design/OutlinedText';
import { Screen, useStage } from '@/components/design/Screen';
import { useHaptics } from '@/hooks/useHaptics';
import { t } from '@/i18n';
import { useStart } from '@/lib/navigation';
import { useActiveSignatures } from '@/store/signatures-store';

const RECENT = 4;
const PRESS_TIME = 220;

export default function HomeScreen() {
  return (
    <Screen background="yellow" center={0.56}>
      <Home />
    </Screen>
  );
}

const Home = () => {
  const { width, top } = useStage();
  const { height: barSpace } = useBarSpace();
  const start = useStart();
  const signatures = useActiveSignatures();
  const isEmpty = signatures.length === 0;

  return (
    <View
      style={[
        styles.page,
        { paddingBottom: barSpace + 22, paddingTop: top + 6 },
      ]}
    >
      {isEmpty ? (
        <OutlinedText
          width={width}
          style={styles.firstTitle}
          lines={[t('home.first1'), t('home.first2')]}
        />
      ) : (
        <>
          <Recent />
          <OutlinedText width={width} lines={[t('home.title')]} />
        </>
      )}
      <View style={styles.middle}>
        <Buzzer onPress={() => start('star')} />
      </View>
      <PillButton
        title={t('home.withoutPhoto')}
        onPress={() => start('blank')}
        variant="small"
        icon="signature"
        style={styles.blank}
      />
    </View>
  );
};

/** The latest autographs, in round frames. */
const Recent = () => {
  const router = useRouter();
  const recent = useActiveSignatures().slice(0, RECENT);
  return (
    <View
      style={[
        styles.recent,
        { justifyContent: recent.length > 2 ? 'space-between' : 'center' },
      ]}
    >
      {recent.map(({ id, celebrityName, signatureImagePath }) => {
        const name = celebrityName || t('common.unnamed');
        return (
          <Pressable
            key={id}
            onPress={() =>
              router.push({
                pathname: '/signature-detail',
                params: { signatureId: id },
              })
            }
            style={styles.bubble}
            accessibilityRole="button"
            accessibilityLabel={t('home.open', { name })}
          >
            <View style={styles.ring}>
              <Image
                source={{ uri: signatureImagePath }}
                style={styles.thumbnail}
              />
            </View>
            <Text style={styles.name} numberOfLines={1}>
              {name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

/** The button goes down under the finger, then the camera opens. */
const Buzzer = ({ onPress }: { onPress: () => void }) => {
  const haptics = useHaptics();
  const [isDown, setIsDown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const press = () => {
    if (isDown) {
      return;
    }
    haptics.triggerHeavy();
    setIsDown(true);
    timer.current = setTimeout(() => {
      setIsDown(false);
      onPress();
    }, PRESS_TIME);
  };

  const drop = { transform: [{ translateY: isDown ? 20 : 0 }] };
  return (
    <View style={styles.buzzer}>
      <View style={styles.base} />
      <View style={styles.side} />
      <Pressable
        onPress={press}
        style={[styles.top, drop]}
        accessibilityRole="button"
        accessibilityLabel={`${t('home.selfie')} ${t('home.press')}`}
      >
        <OutlinedText
          width={250}
          size={64}
          lines={[t('home.selfie')]}
          tilt={0}
          isHeader={false}
        />
        <Text style={styles.press}>{t('home.press')}</Text>
      </Pressable>
      <View style={[styles.mascot, drop]} pointerEvents="none">
        <Mascot size={176} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderRadius: '50%',
    borderWidth: 5,
    height: 184,
    position: 'absolute',
    top: 228,
    width: 314,
  },
  blank: {
    alignSelf: 'center',
  },
  bubble: {
    alignItems: 'center',
    gap: 8,
    width: 84,
  },
  buzzer: {
    alignItems: 'center',
    height: 412,
    width: 314,
  },
  firstTitle: {
    marginTop: 8,
  },
  mascot: {
    position: 'absolute',
    top: 0,
  },
  middle: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    color: palette.ink,
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  page: {
    flex: 1,
  },
  press: {
    color: palette.blanc,
    fontFamily: fonts.bold,
    fontSize: 19,
    marginTop: -8,
  },
  recent: {
    flexDirection: 'row',
    marginBottom: 6,
    paddingHorizontal: 20,
  },
  ring: {
    backgroundColor: palette.blanc,
    borderRadius: 999,
    padding: 3,
  },
  side: {
    backgroundColor: palette.roseFonce,
    borderColor: palette.ink,
    borderRadius: '50%',
    borderWidth: 5,
    height: 204,
    position: 'absolute',
    top: 178,
    width: 260,
  },
  thumbnail: {
    backgroundColor: palette.blanc,
    borderColor: palette.ink,
    borderRadius: 999,
    borderWidth: 3,
    height: 66,
    width: 66,
  },
  top: {
    alignItems: 'center',
    backgroundColor: palette.rose,
    borderColor: palette.ink,
    borderRadius: '50%',
    borderWidth: 5,
    boxShadow: `inset 0 10px 0 ${palette.roseClair}`,
    height: 204,
    justifyContent: 'center',
    position: 'absolute',
    top: 148,
    width: 260,
  },
});
