import { Signature } from '@signature/shared/types';
import { withCanvasSize } from './strokes';

const isFile = (path: string) => !/^https?:/.test(path);

/**
 * iOS moves the documents folder on each app update, so only the end of the
 * path is worth keeping.
 */
const toRelative = (path: string): string =>
  isFile(path) ? path.replace(/^.*\/(?=signatures\/)/, '') : path;

const mapPaths = (
  signature: Signature,
  map: (path: string) => string
): Signature => ({
  ...signature,
  signatureImagePath: map(signature.signatureImagePath),
  ...(signature.photoPath && { photoPath: map(signature.photoPath) }),
  // Older versions also kept the exact position
  ...(signature.location && {
    location: {
      city: signature.location.city,
      country: signature.location.country,
    },
  }),
});

/** From the app to the storage. */
export const toStored = (signature: Signature): Signature =>
  mapPaths(signature, toRelative);

/** From the storage to the app: current folder, real dates, a canvas. */
export const fromStored = (
  stored: Signature,
  documentDirectory: string
): Signature =>
  withCanvasSize({
    ...mapPaths(stored, (path) => {
      const relative = toRelative(path);
      return relative.startsWith('signatures/')
        ? `${documentDirectory}${relative}`
        : path;
    }),
    capturedAt: new Date(stored.capturedAt),
    ...(stored.keepUntil && { keepUntil: new Date(stored.keepUntil) }),
    ...(stored.deletedAt && { deletedAt: new Date(stored.deletedAt) }),
  });
