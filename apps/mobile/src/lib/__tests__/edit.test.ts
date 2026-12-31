import { SignatureColor, type SignatureEdit } from '@signature/shared/types';
import {
  frameOf,
  inkedPaths,
  isSameEdit,
  keepPhotoFull,
  keepStrokesInside,
  originalEdit,
  strokesTransform,
  turnPhoto,
} from '../edit';
import { pictureSize } from '../strokes';

const canvas = { width: 1000, height: 1400 };
const center = { x: 500, y: 1100 };
const edit: SignatureEdit = {
  color: SignatureColor.Pink,
  strokes: { x: 0, y: -300, scale: 0.5 },
  photo: { x: 0, y: 0, scale: 1 },
  turns: 1,
};

const show = (
  point: { x: number; y: number },
  { x, y, scale }: { x: number; y: number; scale: number }
) => ({ x: x + point.x * scale, y: y + point.y * scale });

describe('edit', () => {
  it('leaves the original strokes alone and keeps their times', () => {
    const paths = [
      { color: SignatureColor.Violet, points: [{ x: 1, y: 2, t: 30 }] },
    ];
    expect(inkedPaths({ paths, edit })[0]).toEqual({
      color: SignatureColor.Pink,
      points: [{ x: 1, y: 2, t: 30 }],
    });
    expect(paths[0]?.color).toBe(SignatureColor.Violet);
    expect(inkedPaths({ paths })).toBe(paths);
  });

  it('knows when nothing changed', () => {
    const original = originalEdit({ signatureColor: SignatureColor.Violet });
    expect(isSameEdit(original, { ...original })).toBe(true);
    expect(isSameEdit(original, edit)).toBe(false);
  });

  it('moves the strokes and shrinks them around their middle', () => {
    const place = strokesTransform(edit.strokes, center, canvas, canvas);
    expect(show(center, place)).toEqual({ x: 500, y: 800 });
    expect(show({ x: 700, y: 1100 }, place)).toEqual({ x: 600, y: 800 });
  });

  it('gives the picture the shape of the photo once it has turned', () => {
    expect(frameOf(canvas, edit)).toEqual({ width: 1400, height: 1000 });
    expect(pictureSize({ canvasSize: canvas, edit }, 140)).toEqual({
      width: 140,
      height: 100,
    });
  });

  it('never loses the strokes outside the picture', () => {
    const far = { x: 9000, y: 9000, scale: 9 };
    const kept = keepStrokesInside(far, center, canvas, canvas);
    expect(kept).toEqual({ x: 500, y: 300, scale: 2.5 });
    expect(
      show(center, strokesTransform(kept, center, canvas, canvas))
    ).toEqual({ x: 1000, y: 1400 });
  });

  it('never leaves an empty edge around the photo', () => {
    expect(keepPhotoFull({ x: 50, y: 50, scale: 0.4 }, canvas)).toEqual({
      x: 0,
      y: 0,
      scale: 1,
    });
    expect(keepPhotoFull({ x: 900, y: -900, scale: 2 }, canvas)).toEqual({
      x: 500,
      y: -700,
      scale: 2,
    });
  });

  it('comes back to the same place after four turns', () => {
    const photo = { x: 120, y: -40, scale: 2 };
    expect(turnPhoto(turnPhoto(turnPhoto(turnPhoto(photo))))).toEqual(photo);
  });
});
