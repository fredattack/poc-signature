import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, View } from '@/components/design/native';
import type { Signature } from '@signature/shared/types';
import { palette } from '@signature/ui/theme';
import { Backdrop, type BackdropName } from '@/components/design/Backdrop';
import { Logo } from '@/components/design/Logo';
import { Mascot } from '@/components/design/Mascot';
import { OutlinedText } from '@/components/design/OutlinedText';
import { Polaroid } from '@/components/design/Pieces';
import { pictureSize } from '@/lib/strokes';
import { t } from '@/i18n';

/** The image is drawn for this width, then enlarged to the size asked. */
const DESIGN_WIDTH = 220;
export const STORY_RATIO = 16 / 9;

export const STORY_BACKGROUNDS: (
  BackdropName | (string & NonNullable<unknown>)
)[] = ['pink', 'yellow', 'sage', palette.indigo];

const WALL = [
  { left: 12, top: 22, tilt: -5 },
  { left: 112, top: 30, tilt: 5 },
  { left: 16, top: 152, tilt: 4 },
  { left: 110, top: 160, tilt: -4 },
];

interface StoryImageProps {
  /** One autograph, or the latest ones for the wall. */
  signatures: Signature[];
  isWall: boolean;
  background: string;
  width: number;
}

/** Picture in the shape of a story, for one autograph or for the wall. */
export const StoryImage = ({
  signatures,
  isWall,
  background,
  width,
}: StoryImageProps) => {
  const unit = width / DESIGN_WIDTH;
  const height = width * STORY_RATIO;
  const [first] = signatures;

  return (
    <View style={[styles.story, { height, width }]}>
      <Backdrop name={background} center={0.4} width={width} height={height} />
      {isWall ? (
        WALL.map(({ left, top, tilt }, index) => {
          const signature = signatures[index];
          return (
            signature && (
              <Picture
                key={signature.id}
                signature={signature}
                width={78 * unit}
                frame={5 * unit}
                tilt={tilt}
                left={left * unit}
                top={top * unit}
              />
            )
          );
        })
      ) : (
        <>
          {first && (
            <Picture
              signature={first}
              width={134 * unit}
              frame={8 * unit}
              tilt={-4}
              left={28 * unit}
              top={34 * unit}
            />
          )}
          <View style={[styles.place, { right: -4 * unit, top: 196 * unit }]}>
            <Mascot size={78 * unit} />
          </View>
        </>
      )}
      <OutlinedText
        width={width}
        size={26 * unit}
        outline={6 * unit}
        tilt={-3}
        style={[styles.place, { top: (isWall ? 288 : 274) * unit }]}
        lines={
          isWall
            ? [
                t('share.wall1'),
                { text: t('share.wall2'), color: palette.jaune },
              ]
            : [
                first?.celebrityName || t('share.someone'),
                { text: t('share.signedBy'), color: palette.jaune },
              ]
        }
      />
      <View
        style={[
          styles.name,
          {
            borderRadius: 20 * unit,
            bottom: 10 * unit,
            paddingHorizontal: 10 * unit,
          },
        ]}
      >
        <Logo height={26 * unit} />
      </View>
    </View>
  );
};

const Picture = ({
  signature,
  width,
  frame,
  tilt,
  left,
  top,
}: {
  signature: Signature;
  width: number;
  frame: number;
  tilt: number;
  left: number;
  top: number;
}) => {
  const size = pictureSize(signature, width);
  return (
    <Polaroid
      imageWidth={size.width}
      imageHeight={size.height}
      frame={frame}
      tilt={tilt}
      style={[styles.place, { left: left + (width - size.width) / 2, top }]}
    >
      <Image
        source={{ uri: signature.signatureImagePath }}
        style={StyleSheet.absoluteFill}
        resizeMode={signature.photoPath ? 'cover' : 'contain'}
      />
    </Polaroid>
  );
};

const styles = StyleSheet.create({
  name: {
    alignSelf: 'center',
    backgroundColor: palette.blanc,
    overflow: 'hidden',
    position: 'absolute',
  },
  place: {
    position: 'absolute',
  },
  story: {
    overflow: 'hidden',
  },
});
