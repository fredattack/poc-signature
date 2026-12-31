import React, { useRef, useState } from 'react';
import { Dimensions, StyleSheet, type ViewInstance } from 'react-native';
import {
  Pressable,
  Text,
  Unit,
  useUnit,
  View,
} from '@/components/design/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { captureRef } from 'react-native-view-shot';
import type { Signature } from '@signature/shared/types';
import { fonts, palette } from '@signature/ui/theme';
import { Backdrop } from '@/components/design/Backdrop';
import { PillButton, RoundButton } from '@/components/design/Buttons';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { TopBar } from '@/components/design/Pieces';
import { Screen, SideBySide, useStage } from '@/components/design/Screen';
import { Wallpaper } from '@/components/wallpaper/Wallpaper';
import {
  wallpaperName,
  WALLPAPERS,
  type WallpaperStyle,
} from '@/constants/wallpapers';
import { useImageExport } from '@/hooks/useImageExport';
import { fitInside } from '@/lib/strokes';
import { formatDate, formatTime, t } from '@/i18n';
import { useSignaturesStore } from '@/store/signatures-store';

const PREVIEW_HEIGHT = 406;
/** For a tablet held sideways. */
const PREVIEW_MAX_WIDTH = 380;

export default function WallpaperEditorScreen() {
  const { signatureId } = useLocalSearchParams<{ signatureId: string }>();
  const signature = useSignaturesStore((state) =>
    state.signatures.find(({ id }) => id === signatureId)
  );
  return (
    <Screen background={palette.indigo}>
      {signature && <Editor signature={signature} />}
    </Screen>
  );
}

const Editor = ({ signature }: { signature: Signature }) => {
  const router = useRouter();
  const { bottom, isLying, room } = useStage();
  const { show, notice } = useNotice();
  const { task, save, photosDialog } = useImageExport(show);
  const wallpaper = useRef<ViewInstance | null>(null);
  const [look, setLook] = useState<WallpaperStyle>(WALLPAPERS[3]);
  const [showName, setShowName] = useState(true);
  const [showDate, setShowDate] = useState(true);
  const [now] = useState(() => new Date());

  const unit = useUnit();
  const { width, height } = Dimensions.get('screen');
  // The lock screen of a phone stays upright, however the phone is held
  const screen = isLying ? { width: height, height: width } : { width, height };
  const preview = fitInside(screen, {
    width: PREVIEW_MAX_WIDTH,
    height: isLying ? Math.min(PREVIEW_HEIGHT, room - 20) : PREVIEW_HEIGHT,
  });
  const clockScale = preview.height / PREVIEW_HEIGHT;
  const scale = (preview.width * unit) / screen.width;

  const bar = (
    <TopBar>
      <RoundButton
        icon="chevron-left"
        label={t('common.back')}
        color={palette.blanc}
        onPress={() => router.back()}
      />
      <OutlinedText
        width={isLying ? 230 : 260}
        size={34}
        outline={7}
        lines={[t('wallpaper.title')]}
      />
      {!isLying && <View style={styles.spacer} />}
    </TopBar>
  );
  const picture = (
    <View style={styles.middle}>
      <View style={[styles.phone, preview]}>
        {/* Full size and only shown smaller: exported at the screen's size */}
        <Unit value={1}>
          <View style={[styles.scaled, { transform: [{ scale }] }]}>
            <View
              ref={wallpaper}
              collapsable={false}
              style={{ height: screen.height, width: screen.width }}
            >
              <Wallpaper
                signature={signature}
                look={look}
                width={screen.width}
                height={screen.height}
                showName={showName}
                showDate={showDate}
              />
            </View>
          </View>
        </Unit>
        <View
          style={[
            styles.clock,
            {
              top: 26 * clockScale,
              transform: [{ scale: clockScale }],
            },
          ]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Text style={[styles.day, { color: look.color }]}>
            {formatDate(now)}
          </Text>
          <Text style={[styles.time, { color: look.color }]}>
            {formatTime(now)}
          </Text>
        </View>
      </View>
    </View>
  );
  const choices = (
    <>
      <View style={styles.looks} accessibilityRole="radiogroup">
        {WALLPAPERS.map((option) => {
          const isSelected = option.id === look.id;
          return (
            <Pressable
              key={option.id}
              onPress={() => setLook(option)}
              style={styles.look}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
            >
              <View style={[styles.ring, isSelected && styles.ringSelected]}>
                <View style={styles.dot}>
                  <Backdrop
                    name={option.background}
                    center={0.5}
                    width={38}
                    height={38}
                  />
                </View>
              </View>
              <Text style={styles.lookName}>{t(wallpaperName(option))}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.mentions}>
        {signature.celebrityName !== '' && (
          <Mention
            title={t('wallpaper.name')}
            isOn={showName}
            onToggle={() => setShowName(!showName)}
          />
        )}
        <Mention
          title={t('wallpaper.date')}
          isOn={showDate}
          onToggle={() => setShowDate(!showDate)}
        />
      </View>
      <PillButton
        title={t('wallpaper.save')}
        icon="download"
        loading={task === 'save'}
        disabled={task !== null}
        onPress={() =>
          void save(
            () => captureRef(wallpaper, { format: 'jpg', quality: 0.95 }),
            () => router.replace('/wallpaper-ready')
          )
        }
        style={styles.save}
      />
    </>
  );
  if (isLying) {
    return (
      <>
        <SideBySide bar={bar} picture={picture}>
          {choices}
        </SideBySide>
        {notice}
        {photosDialog}
      </>
    );
  }

  return (
    <View style={[styles.page, { paddingBottom: bottom }]}>
      {bar}
      {picture}
      {choices}
      {notice}
      {photosDialog}
    </View>
  );
};

const Mention = ({
  title,
  isOn,
  onToggle,
}: {
  title: string;
  isOn: boolean;
  onToggle: () => void;
}) => (
  <Pressable
    onPress={onToggle}
    style={[styles.mention, isOn && styles.mentionOn]}
    accessibilityRole="switch"
    accessibilityState={{ checked: isOn }}
  >
    <Text style={[styles.mentionText, isOn && styles.mentionTextOn]}>
      {title}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  clock: {
    alignItems: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    transformOrigin: 'top',
  },
  day: {
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  dot: {
    borderRadius: 999,
    height: 38,
    overflow: 'hidden',
    width: 38,
  },
  look: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    width: 70,
  },
  lookName: {
    color: palette.blanc,
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  looks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 12,
  },
  mention: {
    alignItems: 'center',
    borderColor: palette.ink,
    borderRadius: 999,
    borderWidth: 3,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 20,
  },
  mentionOn: {
    backgroundColor: palette.blanc,
  },
  mentionText: {
    color: palette.blanc,
    fontFamily: fonts.bold,
    fontSize: 16,
  },
  mentionTextOn: {
    color: palette.ink,
  },
  mentions: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    marginVertical: 14,
  },
  middle: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  page: {
    flex: 1,
  },
  phone: {
    borderColor: palette.ink,
    borderRadius: 34,
    borderWidth: 7,
    boxSizing: 'content-box',
    overflow: 'hidden',
  },
  ring: {
    borderColor: palette.blanc,
    borderRadius: 999,
    borderWidth: 3,
    boxSizing: 'content-box',
    margin: 4,
  },
  ringSelected: {
    boxShadow: `0 0 0 4px ${palette.ink}`,
  },
  save: {
    marginHorizontal: 24,
  },
  scaled: {
    transformOrigin: 'top left',
  },
  spacer: {
    width: 48,
  },
  time: {
    fontFamily: fonts.bold,
    fontSize: 48,
    letterSpacing: -1.5,
    lineHeight: 52,
  },
});
