import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Signature,
  SignatureColor,
  SignatureStatus,
  SyncStatus,
} from '@signature/shared/types';
import { useSignaturesStore } from '../signatures-store';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual<object>(
    '@react-native-async-storage/async-storage/jest/async-storage-mock'
  )
);

const signature: Signature = {
  id: 'sig_1',
  celebrityName: 'Test',
  signatureImagePath: 'signatures/sig_1.png',
  signatureColor: SignatureColor.Black,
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

  it('hides a deleted signature', async () => {
    const { addSignature, removeSignature } = useSignaturesStore.getState();
    await addSignature(signature);
    await removeSignature(signature.id);

    expect(useSignaturesStore.getState().getActiveSignatures()).toEqual([]);
  });
});
