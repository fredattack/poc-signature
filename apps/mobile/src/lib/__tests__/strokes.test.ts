import {
  Signature,
  SignatureColor,
  SignatureStatus,
  SyncStatus,
} from '@signature/shared/types';
import {
  canvasForPhoto,
  fitInside,
  strokesBounds,
  toSmoothPath,
  withCanvasSize,
} from '../strokes';
import { fromStored, toStored } from '../stored-signature';

const color = SignatureColor.Black;
const signature: Signature = {
  id: 'sig_1',
  celebrityName: '',
  signatureImagePath: 'file:///old/Documents/signatures/sig_1.png',
  photoPath: 'file:///old/Documents/signatures/sig_1-photo.jpg',
  signatureColor: color,
  paths: [
    {
      points: [
        { x: 100, y: 200 },
        { x: 300, y: 250 },
      ],
      color,
    },
  ],
  capturedAt: new Date('2026-01-01T10:00:00Z'),
  syncStatus: SyncStatus.Pending,
  status: SignatureStatus.Active,
};

describe('strokes', () => {
  it('goes from the first point to the last one', () => {
    const path = toSmoothPath([
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 0 },
    ]);
    expect(path).toBe('M0 0Q10 10 15 5L20 0');
  });

  it('draws a tap as a dot', () => {
    expect(toSmoothPath([{ x: 5, y: 5 }])).toBe('M5 5L5.01 5');
    expect(toSmoothPath([])).toBe('');
  });

  it('keeps the shape of the photo', () => {
    const canvas = canvasForPhoto({ width: 3024, height: 4032 });
    expect(canvas.height / canvas.width).toBeCloseTo(4 / 3);
    expect(fitInside(canvas, { width: 390, height: 300 }).width).toBeCloseTo(
      225
    );
  });

  it('finds the box around the strokes', () => {
    expect(strokesBounds(signature.paths ?? [], 10)).toEqual({
      x: 90,
      y: 190,
      width: 220,
      height: 70,
    });
    expect(strokesBounds([])).toBeNull();
  });

  it('gives a canvas to an old signature', () => {
    const { canvasSize, paths } = withCanvasSize(signature);
    expect(canvasSize).toEqual({ width: 260, height: 110 });
    expect(paths?.[0]?.points[0]).toEqual({ x: 30, y: 30 });
  });
});

describe('stored signature', () => {
  it('finds its images again when the app moves', () => {
    const stored = JSON.parse(JSON.stringify(toStored(signature))) as Signature;
    expect(stored.signatureImagePath).toBe('signatures/sig_1.png');

    const loaded = fromStored(stored, 'file:///new/Documents/');
    expect(loaded.signatureImagePath).toBe(
      'file:///new/Documents/signatures/sig_1.png'
    );
    expect(loaded.photoPath).toBe(
      'file:///new/Documents/signatures/sig_1-photo.jpg'
    );
    expect(loaded.capturedAt).toEqual(signature.capturedAt);
  });

  it('repairs a full path saved by an older version', () => {
    expect(
      fromStored(signature, 'file:///new/Documents/').signatureImagePath
    ).toBe('file:///new/Documents/signatures/sig_1.png');
  });
});
