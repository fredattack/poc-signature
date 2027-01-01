// The wall: autographs taped like polaroids

import React, { useMemo } from 'react';
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { Image, Pressable, useUnit, View } from '@/components/design/native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import Svg, { Polygon } from 'react-native-svg';
import type { Signature } from '@signature/shared/types';
import { palette } from '@signature/ui/theme';
import { AD_WIDTH, AdSlot } from '@/components/ads/AdSlot';
import { PillButton } from '@/components/design/Buttons';
import { useBarSpace, useSideBar } from '@/components/design/FloatingBar';
import { Mascot } from '@/components/design/Mascot';
import { useNotice } from '@/components/design/Notice';
import { OutlinedText } from '@/components/design/OutlinedText';
import { Polaroid, polaroidRoom, Sticker } from '@/components/design/Pieces';
import {
  Column,
  Screen,
  SideBySide,
  useStage,
} from '@/components/design/Screen';
import { Wishes } from '@/components/fans/Wishes';
import { t, tCount } from '@/i18n';
import { daysLeft } from '@/lib/guest';
import { useHasAd } from '@/lib/free-version';
import { useIsGuest } from '@/hooks/useIsGuest';
import { useStart } from '@/lib/navigation';
import { pictureSize } from '@/lib/strokes';
import { useFlash } from '@/store/flash-store';
import { useActiveSignatures } from '@/store/signatures-store';

/** Place of the four pictures of a group; the next group does the same. */
const SPOTS = [
  { width: 190, tilt: -5, tape: palette.jaune, top: 16 },
  { width: 130, tilt: 6, tape: palette.menthe, top: 0 },
  { width: 144, tilt: 4, tape: palette.indigoClair, top: 0 },
  { width: 156, tilt: -4, tape: palette.roseClair, top: 20 },
] as const;
/** Room for one picture; a tablet has more than two in a row. */
const PLACE_WIDTH = 195;
/** Height from which the wall of a tablet held sideways has two rows. */
const TWO_ROWS = 440;

export default function GalleryScreen() {
  const side = useSideBar();
  const { show, notice } = useNotice();
  useFlash(show);
  return (
    <Screen background="night" isWide side={side}>
      <Spotlights />
      <Wall />
      {notice}
    </Screen>
  );
}

const Wall = () => {
  const { isLying } = useStage();
  const signatures = useActiveSignatures();
  if (signatures.length === 0) {
    return (
      <Column>
        <EmptyWall />
      </Column>
    );
  }
  const [only] = signatures;
  return signatures.length === 1 && only ? (
    <Column>
      <OneAutograph signature={only} />
    </Column>
  ) : isLying ? (
    <LongWall signatures={signatures} />
  ) : (
    <FullWall signatures={signatures} />
  );
};

const Spotlights = () => (
  <Svg
    width="100%"
    height="100%"
    viewBox="0 0 390 844"
    preserveAspectRatio="none"
    style={StyleSheet.absoluteFill}
    pointerEvents="none"
  >
    <Polygon
      points="-19,-40 42,-40 389,860 93,860"
      fill={palette.indigoClair}
      opacity={0.2}
    />
    <Polygon
      points="348,-40 409,-40 277,860 -19,860"
      fill={palette.roseClair}
      opacity={0.2}
    />
  </Svg>
);

const Header = ({
  onShare,
  isStacked = false,
}: {
  onShare: () => void;
  isStacked?: boolean;
}) => {
  const { top } = useStage();
  const isGuest = useIsGuest();
  return (
    <View
      style={[styles.header, isStacked ? styles.stacked : { paddingTop: top }]}
    >
      <OutlinedText
        width={226}
        size={44}
        lineHeight={0.98}
        align="left"
        tilt={-3}
        lines={[
          t('gallery.title1'),
          { text: t('gallery.title2'), color: palette.jaune },
        ]}
      />
      {!isGuest && (
        <PillButton
          title={t('gallery.share')}
          onPress={onShare}
          variant="small"
          icon="export"
        />
      )}
    </View>
  );
};

const Taped = ({
  signature,
  width,
  maxHeight,
  tilt,
  tape,
  style,
}: {
  signature: Signature;
  width: number;
  maxHeight?: number;
  tilt: number;
  tape: string;
  style?: StyleProp<ViewStyle>;
}) => {
  const router = useRouter();
  const size = pictureSize(signature, width, maxHeight);
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/signature-detail',
          params: { signatureId: signature.id },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={t('home.open', {
        name: signature.celebrityName || t('common.unnamed'),
      })}
      style={style}
    >
      <Polaroid
        imageWidth={size.width}
        imageHeight={size.height}
        frame={8}
        tilt={tilt}
        tape={tape}
      >
        <Image
          source={{ uri: signature.signatureImagePath }}
          style={StyleSheet.absoluteFill}
          resizeMode={signature.photoPath ? 'cover' : 'contain'}
        />
      </Polaroid>
    </Pressable>
  );
};

/** Held sideways: the wall goes on to the right, on two rows on a tablet. */
const LongWall = ({ signatures }: { signatures: Signature[] }) => {
  const router = useRouter();
  const unit = useUnit();
  const { left, right, room, top } = useStage();
  const rows = room > TWO_ROWS ? 2 : 1;
  const height = room / rows;
  const columns = useMemo(
    () =>
      Array.from({ length: Math.ceil(signatures.length / rows) }, (_, index) =>
        signatures.slice(index * rows, (index + 1) * rows)
      ),
    [rows, signatures]
  );
  return (
    <FlashList
      horizontal
      data={columns}
      // Turning the phone adds the margin of the notch: stay at the start
      maintainVisibleContentPosition={{ disabled: true }}
      keyExtractor={(column) => column[0]?.id ?? ''}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingLeft: left * unit,
        paddingRight: (right + 20) * unit,
      }}
      ListHeaderComponent={
        <View style={[styles.longHeader, { height: room, marginTop: top }]}>
          <Header isStacked onShare={() => router.push('/share')} />
        </View>
      }
      ListFooterComponent={
        <View style={[styles.longFooter, { height: room, marginTop: top }]}>
          <Wishes />
          <AdSlot />
        </View>
      }
      renderItem={({ item, index }) => (
        <View style={[styles.hung, { height: room, marginTop: top }]}>
          {item.map((signature, row) => {
            const place = index * rows + row;
            const spot = SPOTS[place % SPOTS.length];
            const isLarge = (index + row) % 2 === 0;
            return (
              spot && (
                <View
                  key={signature.id}
                  style={[styles.hungPlace, { height: room / item.length }]}
                >
                  <Taped
                    signature={signature}
                    width={height * 0.8}
                    maxHeight={
                      polaroidRoom(height, 8) * (isLarge ? 0.94 : 0.76)
                    }
                    tilt={spot.tilt * 0.7}
                    tape={spot.tape}
                    style={{ marginTop: isLarge ? 8 : -34 / rows }}
                  />
                </View>
              )
            );
          })}
        </View>
      )}
    />
  );
};

const FullWall = ({ signatures }: { signatures: Signature[] }) => {
  const router = useRouter();
  const unit = useUnit();
  const { width } = useStage();
  const { height: barSpace } = useBarSpace();
  const columns = Math.max(2, Math.floor(width / PLACE_WIDTH));
  const rows = useMemo(
    () =>
      Array.from(
        { length: Math.ceil(signatures.length / columns) },
        (_, index) => signatures.slice(index * columns, (index + 1) * columns)
      ),
    [columns, signatures]
  );
  return (
    <FlashList
      data={rows}
      keyExtractor={(row) => row[0]?.id ?? ''}
      contentContainerStyle={{
        paddingBottom: (barSpace + 30) * unit,
      }}
      ListHeaderComponent={<Header onShare={() => router.push('/share')} />}
      ListFooterComponent={
        <>
          <Wishes />
          <AdSlot />
        </>
      }
      renderItem={({ item, index }) => (
        <View style={[styles.row, columns > 2 && styles.wideRow]}>
          {item.map((signature, column) => {
            const spot = SPOTS[(index % 2) * 2 + (column % 2)];
            return (
              spot && (
                <Taped
                  key={signature.id}
                  signature={signature}
                  width={spot.width}
                  tilt={spot.tilt}
                  tape={spot.tape}
                  style={{ marginTop: spot.top }}
                />
              )
            );
          })}
        </View>
      )}
    />
  );
};

/** Dashed places waiting for a picture. */
const FreePlaces = () => (
  <View style={StyleSheet.absoluteFill} pointerEvents="none">
    <View style={[styles.free, styles.free1]} />
    <View style={[styles.free, styles.free2]} />
    <View style={[styles.free, styles.free3]} />
    <View style={[styles.free, styles.free4]} />
  </View>
);

const OneAutograph = ({ signature }: { signature: Signature }) => {
  const router = useRouter();
  const { height: barSpace } = useBarSpace();
  const { isLying, textWidth, pictureWidth, room } = useStage();
  const hasAd = useHasAd();
  // The banner has a set width: the panel takes what it lacks from the picture
  const panelWidth = hasAd ? Math.max(textWidth, AD_WIDTH) : textWidth;
  const { keepUntil } = signature;
  const openShare = () =>
    router.push({
      pathname: '/share',
      params: { signatureId: signature.id },
    });
  const picture = (
    <View>
      <Taped
        signature={signature}
        width={isLying ? pictureWidth - 30 - (panelWidth - textWidth) : 220}
        maxHeight={isLying ? polaroidRoom(room, 8) : undefined}
        tilt={-4}
        tape={palette.menthe}
      />
      <Sticker
        style={styles.count}
        size={keepUntil ? 24 : 26}
        tilt={5}
        background={keepUntil ? palette.jaune : palette.rose}
        color={keepUntil ? palette.ink : palette.blanc}
      >
        {keepUntil
          ? tCount('gallery.days', daysLeft(keepUntil, new Date()))
          : t('gallery.first')}
      </Sticker>
    </View>
  );
  const keep = keepUntil && (
    <PillButton
      title={t('gallery.keep')}
      onPress={() =>
        router.push({
          pathname: '/account',
          params: { next: 'gallery', reason: 'save' },
        })
      }
      style={!isLying && styles.button}
    />
  );
  if (isLying) {
    return (
      <SideBySide picture={picture} panelWidth={panelWidth}>
        <Header onShare={openShare} isStacked />
        {keep}
        <AdSlot style={styles.sideAd} />
      </SideBySide>
    );
  }
  return (
    <View style={[styles.page, { paddingBottom: barSpace + 20 }]}>
      <FreePlaces />
      <Header onShare={openShare} />
      <View style={styles.middle}>{picture}</View>
      {keep}
      <AdSlot style={styles.ad} />
    </View>
  );
};

const EmptyWall = () => {
  const { width, top, isLying, textWidth, room } = useStage();
  const { height: barSpace } = useBarSpace();
  const start = useStart();
  const title = (
    <OutlinedText
      width={isLying ? textWidth : width}
      size={44}
      align={isLying ? 'left' : 'center'}
      tilt={-3}
      lines={[
        t('gallery.title1'),
        { text: t('gallery.empty2'), color: palette.jaune },
      ]}
    />
  );
  const star = (size: number) => (
    <>
      <Mascot size={size} />
      <Sticker size={22} tilt={-3} style={styles.first}>
        {t('gallery.emptySticker')}
      </Sticker>
    </>
  );
  const selfie = (
    <PillButton
      title={t('gallery.selfie')}
      onPress={() => start('star')}
      icon="camera"
      style={!isLying && styles.button}
    />
  );
  if (isLying) {
    return (
      <SideBySide picture={star(Math.min(280, room - 70))}>
        {title}
        {selfie}
      </SideBySide>
    );
  }
  return (
    <View
      style={[styles.page, { paddingBottom: barSpace + 20, paddingTop: top }]}
    >
      <FreePlaces />
      {title}
      <View style={styles.middle}>{star(260)}</View>
      {selfie}
    </View>
  );
};

const styles = StyleSheet.create({
  ad: {
    marginTop: 14,
  },
  button: {
    marginHorizontal: 24,
  },
  count: {
    bottom: -18,
    position: 'absolute',
    right: -30,
  },
  first: {
    marginTop: 12,
  },
  free: {
    borderColor: palette.indigoClair,
    borderRadius: 10,
    borderStyle: 'dashed',
    borderWidth: 3,
    position: 'absolute',
  },
  free1: {
    height: 170,
    left: 18,
    top: 196,
    transform: [{ rotate: '-6deg' }],
    width: 130,
  },
  free2: {
    height: 166,
    right: 20,
    top: 186,
    transform: [{ rotate: '6deg' }],
    width: 126,
  },
  free3: {
    height: 150,
    left: 22,
    top: 500,
    transform: [{ rotate: '5deg' }],
    width: 120,
  },
  free4: {
    height: 156,
    right: 18,
    top: 492,
    transform: [{ rotate: '-5deg' }],
    width: 122,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingLeft: 14,
    paddingRight: 20,
  },
  hung: {
    marginRight: 26,
  },
  hungPlace: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  longFooter: {
    justifyContent: 'center',
  },
  longHeader: {
    justifyContent: 'center',
    marginRight: 6,
  },
  middle: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  page: {
    flex: 1,
  },
  row: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 26,
    paddingHorizontal: 18,
  },
  sideAd: {
    alignSelf: 'flex-start',
  },
  stacked: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    gap: 16,
    marginBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
  },
  wideRow: {
    justifyContent: 'space-evenly',
  },
});
