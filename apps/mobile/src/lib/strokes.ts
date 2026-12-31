import {
  CanvasPath,
  CanvasSize,
  Signature,
  SignatureColor,
} from '@signature/shared/types';

type Point = CanvasPath['points'][number];

/** Strokes are stored in a space of this width, whatever the screen size. */
export const CANVAS_UNITS = 1000;

/** Shape of the canvas when there is no photo. */
export const BLANK_CANVAS: CanvasSize = {
  width: CANVAS_UNITS,
  height: (CANVAS_UNITS * 4) / 3,
};

const STROKE_RATIO = 0.0146;
const HALO_RATIO = 0.032;
export const HALO_OPACITY = 0.8;

export const STROKE_HEX: Record<SignatureColor, string> = {
  [SignatureColor.Black]: '#2C2C2C',
  [SignatureColor.Blue]: '#2563EB',
  [SignatureColor.Red]: '#DC2626',
  [SignatureColor.White]: '#FFFFFF',
  [SignatureColor.SageGreen]: '#8A9A5B',
  [SignatureColor.Violet]: '#4C1D95',
  [SignatureColor.Pink]: '#EC4899',
};

/** Light edge around the strokes, so that they show on any photo. */
export const haloHexFor = (color: SignatureColor): string =>
  color === SignatureColor.White ? '#2C2C2C' : '#FFFFFF';

export const strokeWidthFor = ({ width }: CanvasSize): number =>
  width * STROKE_RATIO;

export const haloWidthFor = ({ width }: CanvasSize): number =>
  width * HALO_RATIO;

export const canvasForPhoto = (photo: CanvasSize): CanvasSize => ({
  width: CANVAS_UNITS,
  height: (CANVAS_UNITS * photo.height) / photo.width,
});

/** Largest size with the shape of `content` that fits in `box`. */
export const fitInside = (content: CanvasSize, box: CanvasSize): CanvasSize => {
  const scale = Math.min(
    box.width / content.width,
    box.height / content.height
  );
  return { width: content.width * scale, height: content.height * scale };
};

/** A picture taller than 3 by 4 may go a little above it. */
const TALLEST = 1.5;

/** Shape of the picture once the photo has turned. */
export const turnedSize = (size: CanvasSize, turns: number): CanvasSize =>
  turns % 2 === 0 ? size : { width: size.height, height: size.width };

/** Size of an autograph in a frame made for a 3 by 4 picture of this width. */
export const pictureSize = (
  { canvasSize = BLANK_CANVAS, edit }: Pick<Signature, 'canvasSize' | 'edit'>,
  width: number,
  maxHeight = Infinity
): CanvasSize =>
  fitInside(turnedSize(canvasSize, edit?.turns ?? 0), {
    width,
    height: Math.min(width * TALLEST, maxHeight),
  });

/**
 * SVG path through the points, curved: each point is the control point of a
 * curve that ends halfway to the next one, so the line has no corners.
 */
export const toSmoothPath = (points: Point[]): string => {
  const [first, ...rest] = points;
  if (!first) {
    return '';
  }
  const last = rest.at(-1);
  if (!last) {
    // A tap: a segment too short to see, which the round cap turns into a dot
    return `M${first.x} ${first.y}L${first.x + 0.01} ${first.y}`;
  }

  const curves = rest.slice(0, -1).map((point, index) => {
    const next = rest[index + 1] ?? last;
    return `Q${point.x} ${point.y} ${(point.x + next.x) / 2} ${(point.y + next.y) / 2}`;
  });
  return `M${first.x} ${first.y}${curves.join('')}L${last.x} ${last.y}`;
};

export interface Bounds extends CanvasSize {
  x: number;
  y: number;
}

/** Smallest box around the strokes, with `padding` on each side. */
export const strokesBounds = (
  paths: CanvasPath[],
  padding = 0
): Bounds | null => {
  const points = paths.flatMap((path) => path.points);
  if (points.length === 0) {
    return null;
  }
  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { x, y } of points) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return {
    x: minX - padding,
    y: minY - padding,
    width: maxX - minX + padding * 2,
    height: maxY - minY + padding * 2,
  };
};

/**
 * Give a canvas to a signature saved before `canvasSize` existed: a box around
 * its strokes, which become relative to that box.
 */
export const withCanvasSize = (signature: Signature): Signature => {
  if (signature.canvasSize || !signature.paths) {
    return signature;
  }
  const tight = strokesBounds(signature.paths);
  const bounds =
    tight &&
    strokesBounds(
      signature.paths,
      Math.max(tight.width, tight.height, 100) * 0.15
    );
  if (!bounds) {
    return signature;
  }
  return {
    ...signature,
    canvasSize: { width: bounds.width, height: bounds.height },
    paths: signature.paths.map((path) => ({
      ...path,
      points: path.points.map(({ x, y }) => ({
        x: x - bounds.x,
        y: y - bounds.y,
      })),
    })),
  };
};
