import React, { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  GestureStateManager,
  useManualGesture,
} from 'react-native-gesture-handler';
import { useUnit } from '@/components/design/native';
import { useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';
import {
  Canvas,
  Group,
  Path,
  Skia,
  type SkPath,
} from '@shopify/react-native-skia';
import {
  CanvasPath,
  CanvasSize,
  SignatureColor,
} from '@signature/shared/types';
import {
  HALO_OPACITY,
  haloHexFor,
  haloWidthFor,
  STROKE_HEX,
  strokeWidthFor,
  toSmoothPath,
} from '@/lib/strokes';

type Points = CanvasPath['points'];

const NO_PATH = Skia.PathBuilder.Make().build();

export interface SignatureCanvasProps {
  /** Coordinate space of the strokes. */
  canvasSize: CanvasSize;
  /** Width on screen, in the units of the design. The height follows the canvas shape. */
  width: number;
  paths: CanvasPath[];
  color?: SignatureColor;
  photoUri?: string;
  backgroundColor?: string;
  accessibilityLabel?: string;
  /** Without it, the canvas only displays. */
  onStrokeComplete?: (path: CanvasPath) => void;
}

export const SignatureCanvas: React.FC<SignatureCanvasProps> = ({
  canvasSize,
  width: designWidth,
  paths,
  color = SignatureColor.Black,
  photoUri,
  backgroundColor,
  accessibilityLabel,
  onStrokeComplete,
}) => {
  const width = designWidth * useUnit();
  const scale = width / canvasSize.width;
  const height = canvasSize.height * scale;

  // The stroke in progress lives on the UI thread: React Native drops moves
  // when JavaScript is busy, and a signature must keep every one of them.
  const finger = useSharedValue<number | null>(null);
  const points = useSharedValue<Points>([]);
  const builder = useSharedValue(Skia.PathBuilder.Make());
  const livePath = useSharedValue<SkPath>(NO_PATH);

  const completeStroke = (stroke: Points) =>
    onStrokeComplete?.({ points: stroke, color });

  // The finished stroke stays until React has drawn it
  useEffect(() => {
    scheduleOnUI(() => {
      'worklet';
      if (finger.value === null) {
        livePath.value = NO_PATH;
      }
    });
  }, [paths, finger, livePath]);

  // Only the finger that began the stroke draws: the hand that holds the
  // phone often touches the screen too.
  const finishStroke = (touchIds: number[]) => {
    'worklet';
    if (finger.value !== null && touchIds.includes(finger.value)) {
      finger.value = null;
      scheduleOnRN(completeStroke, points.value);
    }
  };

  const gesture = useManualGesture({
    onTouchesDown: ({ changedTouches, handlerTag }) => {
      'worklet';
      const touch = changedTouches[0];
      if (finger.value !== null || !touch) {
        return;
      }
      GestureStateManager.activate(handlerTag);
      finger.value = touch.id;
      const point = { x: touch.x / scale, y: touch.y / scale };
      points.value = [point];
      builder.value.reset();
      builder.value.moveTo(point.x, point.y);
      builder.value.lineTo(point.x + 0.01, point.y);
      livePath.value = builder.value.build();
    },
    onTouchesMove: ({ changedTouches }) => {
      'worklet';
      const touch = changedTouches.find(({ id }) => id === finger.value);
      const last = points.value[points.value.length - 1];
      if (!touch || !last) {
        return;
      }
      const point = { x: touch.x / scale, y: touch.y / scale };
      points.value = [...points.value, point];
      builder.value.quadTo(
        last.x,
        last.y,
        (last.x + point.x) / 2,
        (last.y + point.y) / 2
      );
      livePath.value = builder.value.build();
    },
    onTouchesUp: ({ changedTouches, numberOfTouches, handlerTag }) => {
      'worklet';
      finishStroke(changedTouches.map(({ id }) => id));
      if (numberOfTouches === 0) {
        GestureStateManager.deactivate(handlerTag);
      }
    },
    onTouchesCancel: ({ changedTouches }) => {
      'worklet';
      finishStroke(changedTouches.map(({ id }) => id));
    },
  });

  return (
    <View
      style={[styles.container, { backgroundColor, height, width }]}
      accessible={accessibilityLabel !== undefined}
      accessibilityLabel={accessibilityLabel}
    >
      {photoUri && (
        <Image source={{ uri: photoUri }} style={StyleSheet.absoluteFill} />
      )}
      <Canvas style={StyleSheet.absoluteFill}>
        <Group transform={[{ scale }]}>
          {[true, false].map((isHalo) => (
            <Group
              key={String(isHalo)}
              style="stroke"
              strokeWidth={
                isHalo ? haloWidthFor(canvasSize) : strokeWidthFor(canvasSize)
              }
              strokeCap="round"
              strokeJoin="round"
              opacity={isHalo ? HALO_OPACITY : 1}
            >
              {paths.map((stroke, index) => (
                <Path
                  key={index}
                  path={toSmoothPath(stroke.points)}
                  color={
                    isHalo ? haloHexFor(stroke.color) : STROKE_HEX[stroke.color]
                  }
                />
              ))}
              <Path
                path={livePath}
                color={isHalo ? haloHexFor(color) : STROKE_HEX[color]}
              />
            </Group>
          ))}
        </Group>
      </Canvas>
      {onStrokeComplete && (
        <GestureDetector gesture={gesture}>
          <View style={StyleSheet.absoluteFill} collapsable={false} />
        </GestureDetector>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});
