import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Signature,
  SignatureColor,
  SignatureStatus,
  SyncStatus,
} from '@signature/shared/types';
import { api } from '@/services/cloud/api';
import * as app from '@/constants/app';
import { useFreeStore } from '@/store/free-store';
import { usePlusStore } from '@/store/plus-store';
import { useSignaturesStore } from '@/store/signatures-store';
import { useAdSwitchStore } from '@/store/ad-switch-store';
import { isOpeningAdDue, isWallFull } from '../free-version';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual<object>(
    '@react-native-async-storage/async-storage/jest/async-storage-mock'
  )
);
jest.mock('expo-file-system/legacy', () => ({}));
jest.mock('@/services/cloud/api', () => ({
  api: { adSwitches: jest.fn() },
}));
jest.mock('@/constants/app', () => ({
  __esModule: true,
  ...jest.requireActual<object>('@/constants/app'),
  HAS_FREE_VERSION: true,
  HAS_REAL_ADS: true,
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
    useFreeStore.getState().allowAd(false);
    useFreeStore.getState().markPlusOffered();
    useFreeStore.setState({ isAdAllowed: null, isPlusOffered: false });
    await useFreeStore.getState().load();

    expect(useFreeStore.getState()).toMatchObject({
      isAdAllowed: false,
      isPlusOffered: true,
    });
  });

  describe('ad in full page', () => {
    const now = new Date('2027-02-01T10:00:00Z').getTime();
    const HOUR = 3_600_000;

    beforeEach(() => {
      hang(1);
      useFreeStore.setState({ isAdAllowed: true, openingAdAt: null });
      useAdSwitchStore.setState({ wall: true, opening: true });
    });

    it('comes once the first autograph is kept', () => {
      expect(isOpeningAdDue(now)).toBe(true);
      hang(0);
      expect(isOpeningAdDue(now)).toBe(false);
    });

    it('comes at most once a day, even with a clock set back', () => {
      const showAt = (openingAdAt: number) =>
        useFreeStore.setState({ openingAdAt });
      showAt(now - 23 * HOUR);
      expect(isOpeningAdDue(now)).toBe(false);
      showAt(now - 24 * HOUR);
      expect(isOpeningAdDue(now)).toBe(true);
      showAt(now + 900 * HOUR);
      expect(isOpeningAdDue(now)).toBe(true);
    });

    it.each([null, false])('never comes when the answer is %s', (answer) => {
      useFreeStore.setState({ isAdAllowed: answer });
      expect(isOpeningAdDue(now)).toBe(false);
    });

    it('never comes with signIdol+, nor before it is on sale', () => {
      usePlusStore.setState({ isPlus: true });
      expect(isOpeningAdDue(now)).toBe(false);
      usePlusStore.setState({ isPlus: false });
      sell(false);
      expect(isOpeningAdDue(now)).toBe(false);
    });

    it('has its own switch on the server, and remembers it', async () => {
      const ask = jest.mocked(api.adSwitches);
      ask.mockResolvedValueOnce({ wall: true, opening: false });
      await useAdSwitchStore.getState().load();
      expect(useAdSwitchStore.getState().wall).toBe(true);
      expect(isOpeningAdDue(now)).toBe(false);

      useAdSwitchStore.setState({ opening: true });
      ask.mockRejectedValueOnce(new Error('offline'));
      await useAdSwitchStore.getState().load();
      expect(isOpeningAdDue(now)).toBe(false);
    });

    it('shows nothing real until a build asks for it', () => {
      expect(
        jest.requireActual<typeof app>('@/constants/app').HAS_REAL_ADS
      ).toBe(false);
    });
  });
});
