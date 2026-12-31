// Changes made after the signature: where the strokes and the photo go.
// Nothing here touches the original, so that it can always come back.

import type {
  CanvasPath,
  CanvasSize,
  Placement,
  Signature,
  SignatureEdit,
} from '@signature/shared/types';
import { strokesBounds, turnedSize } from './strokes';

const IN_PLACE: Placement = { x: 0, y: 0, scale: 1 };

export const STROKES_SCALE = { min: 0.25, max: 2.5 };
export const PHOTO_SCALE = { min: 1, max: 5 };

/** The edit of a signature that was never changed. */
export const originalEdit = ({
  signatureColor,
}: Pick<Signature, 'signatureColor'>): SignatureEdit => ({
  color: signatureColor,
  strokes: IN_PLACE,
  photo: IN_PLACE,
  turns: 0,
});

const isSamePlace = (a: Placement, b: Placement) =>
  a.x === b.x && a.y === b.y && a.scale === b.scale;

export const isSameEdit = (a: SignatureEdit, b: SignatureEdit): boolean =>
  a.color === b.color &&
  a.turns === b.turns &&
  isSamePlace(a.strokes, b.strokes) &&
  isSamePlace(a.photo, b.photo);

export const isPhotoEdited = (edit?: SignatureEdit): boolean =>
  edit !== undefined &&
  (edit.turns !== 0 || !isSamePlace(edit.photo, IN_PLACE));

/** The picture as it is now, in the units of the strokes. */
export const frameOf = (canvas: CanvasSize, edit?: SignatureEdit): CanvasSize =>
  turnedSize(canvas, edit?.turns ?? 0);

/** The strokes in the ink chosen last. */
export const inkedPaths = ({
  paths = [],
  edit,
}: Pick<Signature, 'paths' | 'edit'>): CanvasPath[] =>
  edit ? paths.map((path) => ({ ...path, color: edit.color })) : paths;

/** Middle of the strokes: they grow and shrink around it. */
export const strokesCenter = (
  paths: CanvasPath[] = []
): { x: number; y: number } => {
  const bounds = strokesBounds(paths);
  return bounds
    ? { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
    : { x: 0, y: 0 };
};

const clamp = (value: number, min: number, max: number) => {
  'worklet';
  return Math.min(max, Math.max(min, value));
};

/** Keep the middle of the strokes in the picture, so that they are never lost. */
export const keepStrokesInside = (
  { x, y, scale }: Placement,
  center: { x: number; y: number },
  canvas: CanvasSize,
  frame: CanvasSize
): Placement => {
  'worklet';
  const fromMiddle = {
    x: center.x - canvas.width / 2,
    y: center.y - canvas.height / 2,
  };
  return {
    x: clamp(
      x,
      -frame.width / 2 - fromMiddle.x,
      frame.width / 2 - fromMiddle.x
    ),
    y: clamp(
      y,
      -frame.height / 2 - fromMiddle.y,
      frame.height / 2 - fromMiddle.y
    ),
    scale: clamp(scale, STROKES_SCALE.min, STROKES_SCALE.max),
  };
};

/** Keep the photo over the whole picture: no empty edge. */
export const keepPhotoFull = (
  photo: Placement,
  frame: CanvasSize
): Placement => {
  'worklet';
  const scale = clamp(photo.scale, PHOTO_SCALE.min, PHOTO_SCALE.max);
  const free = {
    x: (frame.width * (scale - 1)) / 2,
    y: (frame.height * (scale - 1)) / 2,
  };
  return {
    x: clamp(photo.x, -free.x, free.x),
    y: clamp(photo.y, -free.y, free.y),
    scale,
  };
};

/** One more quarter turn: the part of the photo that was shown stays shown. */
export const turnPhoto = ({ x, y, scale }: Placement): Placement => ({
  x: -y,
  y: x,
  scale,
});

/** From the strokes as signed to the picture as it is now. */
export const strokesTransform = (
  { x, y, scale }: Placement,
  center: { x: number; y: number },
  canvas: CanvasSize,
  frame: CanvasSize
) => {
  'worklet';
  return {
    x: x + center.x * (1 - scale) + (frame.width - canvas.width) / 2,
    y: y + center.y * (1 - scale) + (frame.height - canvas.height) / 2,
    scale,
  };
};
