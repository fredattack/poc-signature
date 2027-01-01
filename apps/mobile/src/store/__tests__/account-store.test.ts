import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Signature,
  SignatureColor,
  SignatureStatus,
  SyncStatus,
} from '@signature/shared/types';
import { api } from '@/services/cloud/api';
import { findSavedIds, syncSignatures } from '@/services/cloud/signatures-sync';
import { useAccountStore } from '../account-store';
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
jest.mock('@/services/cloud/api', () => ({
  ApiError: class extends Error {},
  isCloudAvailable: true,
  setSessionLostListener: jest.fn(),
  api: {
    register: jest.fn().mockResolvedValue({ id: 'me', email: 'a@b.be' }),
    logout: jest.fn().mockResolvedValue(undefined),
    deleteAccount: jest.fn().mockResolvedValue(undefined),
  },
}));
jest.mock('@/services/cloud/signatures-sync', () => ({
  syncSignatures: jest.fn().mockResolvedValue(undefined),
  findSavedIds: jest.fn(),
}));

const NOW = new Date('2026-01-10');

const signature = (id: string, changes: Partial<Signature> = {}) => ({
  id,
  celebrityName: 'Test',
  signatureImagePath: `file:///documents/signatures/${id}.jpg`,
  signatureColor: SignatureColor.Black,
  capturedAt: new Date('2026-01-01'),
  syncStatus: SyncStatus.Pending,
  status: SignatureStatus.Active,
  ...changes,
});

const ids = () => useSignaturesStore.getState().signatures.map(({ id }) => id);

const start = (...signatures: Signature[]) =>
  useSignaturesStore.setState({ signatures });

describe('account store', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    useAccountStore.setState({ account: null, syncState: 'idle' });
  });

  it('keeps a provisional selfie for good once the account exists', async () => {
    start(signature('guest', { keepUntil: new Date('2026-01-08') }));
    await useAccountStore.getState().register('a@b.be', 'password');
    await useSignaturesStore.getState().removeExpired(NOW);

    expect(ids()).toEqual(['guest']);
    expect(syncSignatures).toHaveBeenCalledWith('me');
  });

  it('empties the phone of what is online, and keeps the rest', async () => {
    useAccountStore.setState({ account: { id: 'me', email: 'a@b.be' } });
    start(signature('online'), signature('not_sent'));
    jest.mocked(findSavedIds).mockResolvedValueOnce(['online']);

    expect(await useAccountStore.getState().logout()).toBe(1);
    expect(ids()).toEqual(['not_sent']);
    expect(api.logout).toHaveBeenCalled();
  });

  it('erases nothing on logout when the cloud does not answer', async () => {
    useAccountStore.setState({ account: { id: 'me', email: 'a@b.be' } });
    start(signature('one'), signature('two'));
    jest.mocked(findSavedIds).mockRejectedValueOnce(new Error('offline'));

    expect(await useAccountStore.getState().logout()).toBe(2);
    expect(ids()).toEqual(['one', 'two']);
  });

  it('erases nothing when the password of the deletion is wrong', async () => {
    useAccountStore.setState({ account: { id: 'me', email: 'a@b.be' } });
    start(signature('one'));
    jest.mocked(api.deleteAccount).mockRejectedValueOnce(new Error('422'));

    await expect(
      useAccountStore.getState().deleteAccount('wrong')
    ).rejects.toThrow();
    expect(ids()).toEqual(['one']);
  });
});

describe('without an account', () => {
  it('erases only a provisional selfie whose time has passed', async () => {
    const past = new Date('2026-01-09');
    start(
      signature('expired', { keepUntil: past }),
      signature('still_there', { keepUntil: new Date('2026-01-11') }),
      signature('older_than_the_rule'),
      signature('of_an_account', { keepUntil: past, userId: 'me' })
    );
    await useSignaturesStore.getState().removeExpired(NOW);

    expect(ids()).toEqual([
      'still_there',
      'older_than_the_rule',
      'of_an_account',
    ]);
  });

  it('remembers the end date after a restart', async () => {
    const keepUntil = new Date('2026-01-11');
    start();
    await useSignaturesStore
      .getState()
      .addSignature(signature('guest', { keepUntil }));
    start();
    await useSignaturesStore.getState().loadSignatures();

    expect(useSignaturesStore.getState().signatures[0]?.keepUntil).toEqual(
      keepUntil
    );
  });
});
