import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Signature,
  SignatureColor,
  SignatureStatus,
  SyncStatus,
} from '@signature/shared/types';
import { STORAGE_KEYS } from '@signature/shared/utils';
import { useSignaturesStore } from '../signatures-store';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual<object>(
    '@react-native-async-storage/async-storage/jest/async-storage-mock'
  )
);

jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file:///documents/',
  getInfoAsync: jest.fn().mockResolvedValue({ exists: true }),
  deleteAsync: jest.fn().mockResolvedValue(undefined),
}));

const signature: Signature = {
  id: 'sig_1',
  celebrityName: 'Test',
  signatureImagePath: 'signatures/sig_1.png',
  signatureColor: SignatureColor.Black,
  canvasSize: { width: 10, height: 10 },
  paths: [{ points: [{ x: 1, y: 2 }], color: SignatureColor.Black }],
  capturedAt: new Date('2026-01-01'),
  syncStatus: SyncStatus.Pending,
  status: SignatureStatus.Active,
};

describe('signatures store', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    useSignaturesStore.setState({ signatures: [] });
  });

  it('restores a saved signature with its strokes', async () => {
    await useSignaturesStore.getState().addSignature(signature);
    useSignaturesStore.setState({ signatures: [] });
    await useSignaturesStore.getState().loadSignatures();

    const [restored] = useSignaturesStore.getState().getActiveSignatures();
    expect(restored?.paths).toEqual(signature.paths);
  });

  it('forgets the exact position kept by an older version', async () => {
    const place = { city: 'Liège', country: 'Belgique' };
    await AsyncStorage.setItem(
      STORAGE_KEYS.SIGNATURES,
      JSON.stringify([
        {
          ...signature,
          location: { ...place, latitude: 50.6, longitude: 5.5 },
        },
      ])
    );
    await useSignaturesStore.getState().loadSignatures();

    const [restored] = useSignaturesStore.getState().getActiveSignatures();
    expect(restored?.location).toEqual(place);
  });

  it('hides a deleted signature', async () => {
    const { addSignature, removeSignature } = useSignaturesStore.getState();
    await addSignature(signature);
    await removeSignature(signature.id);

    expect(useSignaturesStore.getState().getActiveSignatures()).toEqual([]);
  });

  it('deletes the images with the signature', async () => {
    const { addSignature, removeSignature } = useSignaturesStore.getState();
    await addSignature({ ...signature, photoPath: 'signatures/photo.jpg' });
    await removeSignature(signature.id);

    expect(FileSystem.deleteAsync).toHaveBeenCalledWith('signatures/photo.jpg');
    expect(useSignaturesStore.getState().signatures).toEqual([]);
  });

  it('keeps every letter typed quickly', async () => {
    const { addSignature, updateSignature } = useSignaturesStore.getState();
    await addSignature(signature);
    await Promise.all([
      updateSignature(signature.id, { celebrityName: 'A' }),
      updateSignature(signature.id, { backgroundColor: '#000000' }),
      updateSignature(signature.id, { celebrityName: 'Ab' }),
    ]);

    const [updated] = useSignaturesStore.getState().signatures;
    expect(updated).toMatchObject({
      celebrityName: 'Ab',
      backgroundColor: '#000000',
    });
  });
});
