import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Signature,
  SignatureColor,
  SignatureStatus,
  SyncStatus,
} from '@signature/shared/types';
import * as app from '@/constants/app';
import { useFreeStore } from '@/store/free-store';
import { usePlusStore } from '@/store/plus-store';
import { useSignaturesStore } from '@/store/signatures-store';
import { isWallFull } from '../free-version';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual<object>(
    '@react-native-async-storage/async-storage/jest/async-storage-mock'
  )
);
jest.mock('expo-file-system/legacy', () => ({}));
jest.mock('@/constants/app', () => ({
  __esModule: true,
  ...jest.requireActual<object>('@/constants/app'),
  HAS_FREE_VERSION: true,
}));

const sell = (isSold: boolean) =>
  Object.assign(app, { HAS_FREE_VERSION: isSold });

const hang = (count: number) =>
  useSignaturesStore.setState({
    signatures: Array.from({ length: count }, (_, index): Signature => ({
      id: `sig_${index}`,
      celebrityName: 'Test',
      signatureImagePath: 'signatures/sig.jpg',
      signatureColor: SignatureColor.Black,
      capturedAt: new Date('2026-01-01'),
      syncStatus: SyncStatus.Synced,
      status: SignatureStatus.Active,
    })),
  });

describe('free version', () => {
  beforeEach(() => {
    sell(true);
    usePlusStore.setState({ isPlus: false });
  });

  it('is full from the third autograph', () => {
    hang(2);
    expect(isWallFull()).toBe(false);
    hang(3);
    expect(isWallFull()).toBe(true);
  });

  it('is never full with signIdol+', () => {
    hang(8);
    usePlusStore.setState({ isPlus: true });
    expect(isWallFull()).toBe(false);
  });

  it('has no limit while signIdol+ cannot be bought', () => {
    sell(false);
    hang(8);
    expect(isWallFull()).toBe(false);
  });

  it('is off unless a build asks for it', () => {
    expect(
      jest.requireActual<typeof app>('@/constants/app').HAS_FREE_VERSION
    ).toBe(false);
  });

  it('remembers both answers', async () => {
    await AsyncStorage.clear();
    useFreeStore.getState().chooseAds('plain');
    useFreeStore.getState().markPlusOffered();
    useFreeStore.setState({ adChoice: null, isPlusOffered: false });
    await useFreeStore.getState().load();

    expect(useFreeStore.getState()).toMatchObject({
      adChoice: 'plain',
      isPlusOffered: true,
    });
  });
});
