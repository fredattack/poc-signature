import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, type OpenedAccount } from '@/services/cloud/api';
import { useAccountStore } from '../account-store';
import { usePlusStore } from '../plus-store';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual<object>(
    '@react-native-async-storage/async-storage/jest/async-storage-mock'
  )
);
jest.mock('expo-file-system/legacy', () => ({}));
jest.mock('@/services/cloud/api', () => ({
  ApiError: class extends Error {},
  isCloudAvailable: true,
  setSessionLostListener: jest.fn(),
  api: { login: jest.fn(), me: jest.fn(), logout: jest.fn() },
}));
jest.mock('@/services/cloud/signatures-sync', () => ({
  syncSignatures: jest.fn().mockResolvedValue(undefined),
  findSavedIds: jest.fn().mockResolvedValue([]),
}));

const SOON = '2027-02-01T12:00:00+00:00';
const opened = (plusUntil: string | null): OpenedAccount => ({
  id: 'me',
  email: 'a@b.be',
  plusUntil,
});
const isPlus = () => usePlusStore.getState().isPlus;
const settle = async () => {
  for (let turn = 0; turn < 20; turn++) {
    await new Promise(process.nextTick);
  }
};

describe('signIdol+', () => {
  beforeEach(async () => {
    jest
      .useFakeTimers({ doNotFake: ['nextTick'] })
      .setSystemTime(new Date('2027-01-01T12:00:00Z'));
    await AsyncStorage.clear();
    usePlusStore.setState({ until: null, isPlus: false, isLoaded: false });
    useAccountStore.setState({ account: null, syncState: 'idle' });
    jest.mocked(api.login).mockResolvedValue(opened(SOON));
    jest.mocked(api.me).mockResolvedValue(opened(SOON));
  });
  afterEach(() => jest.useRealTimers());

  it('comes with the account, and leaves with it', async () => {
    await useAccountStore.getState().login('a@b.be', 'secret');
    expect(isPlus()).toBe(true);
    await useAccountStore.getState().logout();
    expect(isPlus()).toBe(false);
  });

  it('is still there without a network, until its last day', async () => {
    usePlusStore.getState().keep(SOON);
    await settle();
    usePlusStore.setState({ until: null, isPlus: false });
    await usePlusStore.getState().load();
    expect(isPlus()).toBe(true);

    jest.setSystemTime(new Date('2027-02-01T12:00:01Z'));
    usePlusStore.getState().check();
    expect(isPlus()).toBe(false);
  });

  it('opens when a code was used on another phone', async () => {
    jest.mocked(api.login).mockResolvedValue(opened(null));
    jest.mocked(api.me).mockResolvedValue(opened(null));
    await useAccountStore.getState().login('a@b.be', 'secret');
    await settle();
    expect(isPlus()).toBe(false);

    jest.mocked(api.me).mockResolvedValue(opened(SOON));
    await useAccountStore.getState().sync();
    await settle();
    expect(isPlus()).toBe(true);
  });

  it('is not closed by an answer older than the code', async () => {
    jest.mocked(api.login).mockResolvedValue(opened(null));
    let answer: (account: OpenedAccount) => void = () => undefined;
    jest
      .mocked(api.me)
      .mockReturnValue(new Promise((resolve) => (answer = resolve)));
    await useAccountStore.getState().login('a@b.be', 'secret');
    usePlusStore.getState().keep(SOON);
    answer(opened(null));
    await settle();
    expect(isPlus()).toBe(true);
  });
});
