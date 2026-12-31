import React from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { Group, Path, type SkPath } from '@shopify/react-native-skia';
import type {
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

interface StrokesProps {
  paths: CanvasPath[];
  canvasSize: CanvasSize;
  /** The stroke in progress. */
  live?: { path: SharedValue<SkPath>; color: SignatureColor };
}

/** The strokes and their light edge, to put in a Skia canvas. */
export const Strokes = ({ paths, canvasSize, live }: StrokesProps) =>
  // All the edges first: they must not cover the strokes
  [true, false].map((isHalo) => (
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
          color={isHalo ? haloHexFor(stroke.color) : STROKE_HEX[stroke.color]}
        />
      ))}
      {live && (
        <Path
          path={live.path}
          color={isHalo ? haloHexFor(live.color) : STROKE_HEX[live.color]}
        />
      )}
    </Group>
  ));
