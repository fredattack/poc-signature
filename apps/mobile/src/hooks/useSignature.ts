import { useCallback, useState } from 'react';
import {
  CanvasPath,
  CanvasSize,
  Signature,
  SignatureColor,
  SignatureStatus,
  SyncStatus,
} from '@signature/shared/types';
import { useSignaturesStore } from '@/store/signatures-store';
import { fileSystem } from '@/services/storage/file-system';
import { renderSignature } from '@/services/export/signature-image';
import { useAccountStore } from '@/store/account-store';
import { isCloudAvailable } from '@/services/cloud/api';
import { keepUntilFrom } from '@/lib/guest';
import { useAnalytics } from './useAnalytics';

interface UseSignatureOptions {
  canvasSize: CanvasSize;
  /** The photo to sign, if there is one. */
  photoUri?: string;
  initialColor: SignatureColor;
  initialBackground?: string;
}

const createId = () =>
  `sig_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

export const useSignature = ({
  canvasSize,
  photoUri,
  initialColor,
  initialBackground,
}: UseSignatureOptions) => {
  const [paths, setPaths] = useState<CanvasPath[]>([]);
  const [color, setColor] = useState(initialColor);
  const [backgroundColor, setBackgroundColor] = useState(initialBackground);
  const [isSaving, setIsSaving] = useState(false);

  const addSignature = useSignaturesStore((state) => state.addSignature);
  const { trackSignatureEvent } = useAnalytics();

  const addPath = useCallback((path: CanvasPath) => {
    setPaths((previous) => [...previous, path]);
  }, []);

  const undo = useCallback(() => {
    setPaths((previous) => previous.slice(0, -1));
  }, []);

  const clear = useCallback(() => {
    setPaths([]);
    trackSignatureEvent('cleared');
  }, [trackSignatureEvent]);

  /** One color for the whole signature, strokes already drawn included. */
  const changeColor = useCallback((next: SignatureColor) => {
    setColor(next);
    setPaths((previous) => previous.map((path) => ({ ...path, color: next })));
  }, []);

  const save = async (): Promise<Signature | null> => {
    setIsSaving(true);
    try {
      const id = createId();
      const photoPath = photoUri
        ? await fileSystem.saveSignatureFile(photoUri, `${id}-photo`)
        : undefined;
      const drawing = { id, paths, canvasSize, photoPath, backgroundColor };
      const image = await renderSignature(drawing, 'signed');

      const signature: Signature = {
        ...drawing,
        celebrityName: '',
        signatureImagePath: await fileSystem.saveSignatureFile(image, id),
        signatureColor: color,
        capturedAt: new Date(),
        ...(isCloudAvailable &&
          !useAccountStore.getState().account && {
            keepUntil: keepUntilFrom(new Date()),
          }),
        syncStatus: SyncStatus.Pending,
        status: SignatureStatus.Active,
      };
      await addSignature(signature);

      trackSignatureEvent('saved', {
        signature_id: id,
        signature_color: color,
        has_photo: photoPath !== undefined,
      });
      return signature;
    } catch (error) {
      console.error('Save signature error:', error);
      trackSignatureEvent('save_failed');
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    paths,
    color,
    backgroundColor,
    isSaving,
    addPath,
    undo,
    clear,
    changeColor,
    setBackgroundColor,
    save,
  };
};
