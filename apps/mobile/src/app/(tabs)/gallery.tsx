// The wall: autographs taped like polaroids

import React, { useMemo } from 'react';
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { Image, Pressable, useUnit, View } from '@/components/design/native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import Svg, { Polygon } from 'react-native-svg';
import type { Signature } from '@signature/shared/types';
import { palette } from '@signature/ui/theme';
import { PillButton } from '@/components/design/Buttons';
import { useBarSpace } from '@/components/design/FloatingBar';
import { Mascot } from '@/components/design/Mascot';
import { OutlinedText } from '@/components/design/OutlinedText';
import { Polaroid, Sticker } from '@/components/design/Pieces';
import { Column, Screen, useStage } from '@/components/design/Screen';
import { t, tCount } from '@/i18n';
import { daysLeft } from '@/lib/guest';
import { useStart } from '@/lib/navigation';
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

export default function GalleryScreen() {
  return (
    <Screen background="night" isWide>
      <Spotlights />
      <Wall />
    </Screen>
  );
}

const Wall = () => {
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

const Header = ({ onShare }: { onShare: () => void }) => {
  const { top } = useStage();
  return (
    <View style={[styles.header, { paddingTop: top }]}>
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
      <PillButton
        title={t('gallery.share')}
        onPress={onShare}
        variant="small"
        icon="export"
      />
    </View>
  );
};

const Taped = ({
  signature,
  width,
  tilt,
  tape,
  style,
}: {
  signature: Signature;
  width: number;
  tilt: number;
  tape: string;
  style?: StyleProp<ViewStyle>;
}) => {
  const router = useRouter();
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
      <Polaroid imageWidth={width} frame={8} tilt={tilt} tape={tape}>
        <Image
          source={{ uri: signature.signatureImagePath }}
          style={StyleSheet.absoluteFill}
          resizeMode={signature.photoPath ? 'cover' : 'contain'}
        />
      </Polaroid>
    </Pressable>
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
      contentContainerStyle={{ paddingBottom: (barSpace + 30) * unit }}
      ListHeaderComponent={
        <Header
          onShare={() =>
            router.push({ pathname: '/share', params: { origin: 'gallery' } })
          }
        />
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
  const { keepUntil } = signature;
  return (
    <View style={[styles.page, { paddingBottom: barSpace + 20 }]}>
      <FreePlaces />
      <Header
        onShare={() =>
          router.push({
            pathname: '/share',
            params: { origin: 'gallery', signatureId: signature.id },
          })
        }
      />
      <View style={styles.middle}>
        <View>
          <Taped
            signature={signature}
            width={220}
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
      </View>
      {keepUntil && (
        <PillButton
          title={t('gallery.keep')}
          onPress={() =>
            router.push({
              pathname: '/account',
              params: { next: 'gallery', reason: 'save' },
            })
          }
          style={styles.button}
        />
      )}
    </View>
  );
};

const EmptyWall = () => {
  const { width, top } = useStage();
  const { height: barSpace } = useBarSpace();
  const start = useStart();
  return (
    <View
      style={[styles.page, { paddingBottom: barSpace + 20, paddingTop: top }]}
    >
      <FreePlaces />
      <OutlinedText
        width={width}
        size={44}
        tilt={-3}
        lines={[
          t('gallery.title1'),
          { text: t('gallery.empty2'), color: palette.jaune },
        ]}
      />
      <View style={styles.middle}>
        <Mascot size={260} />
        <Sticker size={22} tilt={-3} style={styles.first}>
          {t('gallery.emptySticker')}
        </Sticker>
      </View>
      <PillButton
        title={t('gallery.selfie')}
        onPress={() => start('star')}
        icon="camera"
        style={styles.button}
      />
    </View>
  );
};

const styles = StyleSheet.create({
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
  wideRow: {
    justifyContent: 'space-evenly',
  },
});
