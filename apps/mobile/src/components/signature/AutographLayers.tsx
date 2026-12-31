import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';
import { Canvas, Group } from '@shopify/react-native-skia';
import type {
  CanvasPath,
  CanvasSize,
  Placement,
  SignatureEdit,
} from '@signature/shared/types';
import { useUnit } from '@/components/design/native';
import { frameOf, strokesCenter, strokesTransform } from '@/lib/edit';
import { Strokes } from './Strokes';

export interface Places {
  strokes: Placement;
  photo: Placement;
}

const IN_PLACE: Placement = { x: 0, y: 0, scale: 1 };

interface AutographLayersProps {
  canvasSize: CanvasSize;
  paths: CanvasPath[];
  photoUri?: string;
  edit?: SignatureEdit;
  /** Follows the fingers in the editor, instead of the places of `edit`. */
  places?: SharedValue<Places>;
  /** Width on screen, in the units of the design. */
  width: number;
}

/** The photo and the strokes, where the last edit has put them. */
export const AutographLayers = ({
  canvasSize,
  paths,
  photoUri,
  edit,
  places,
  width: designWidth,
}: AutographLayersProps) => {
  const frame = frameOf(canvasSize, edit);
  const width = designWidth * useUnit();
  const scale = width / frame.width;
  const center = useMemo(() => strokesCenter(paths), [paths]);
  const turns = edit?.turns ?? 0;
  const saved = {
    strokes: edit?.strokes ?? IN_PLACE,
    photo: edit?.photo ?? IN_PLACE,
  };

  const photoStyle = useAnimatedStyle(() => {
    const photo = places?.value.photo ?? saved.photo;
    return {
      transform: [
        { translateX: photo.x * scale },
        { translateY: photo.y * scale },
        { rotate: `${turns * 90}deg` },
        { scale: photo.scale },
      ],
    };
  });
  const transform = useDerivedValue(() => {
    const place = strokesTransform(
      places?.value.strokes ?? saved.strokes,
      center,
      canvasSize,
      frame
    );
    return [
      { scale },
      { translateX: place.x },
      { translateY: place.y },
      { scale: place.scale },
    ];
  });

  return (
    <View style={[styles.frame, { height: frame.height * scale, width }]}>
      {photoUri && (
        <Animated.Image
          source={{ uri: photoUri }}
          style={[
            styles.photo,
            {
              height: canvasSize.height * scale,
              left: ((frame.width - canvasSize.width) / 2) * scale,
              top: ((frame.height - canvasSize.height) / 2) * scale,
              width: canvasSize.width * scale,
            },
            photoStyle,
          ]}
        />
      )}
      <Canvas style={StyleSheet.absoluteFill}>
        <Group transform={transform}>
          <Strokes paths={paths} canvasSize={canvasSize} />
        </Group>
      </Canvas>
    </View>
  );
};

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
  },
  photo: {
    position: 'absolute',
  },
});
