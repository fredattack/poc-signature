import { api } from '@/services/cloud/api';
import { useFansStore } from '../fans-store';

jest.mock('@/services/cloud/api', () => ({
  api: { isFansOpen: jest.fn() },
  isCloudAvailable: true,
}));
jest.mock('@/services/storage/async-storage', () => {
  const kept = new Map<string, unknown>();
  return {
    asyncStorage: {
      get: (key: string) => Promise.resolve(kept.get(key) ?? null),
      set: (key: string, value: unknown) =>
        Promise.resolve(void kept.set(key, value)),
    },
  };
});

const isFansOpen = jest.mocked(api.isFansOpen);
const load = async () => {
  await useFansStore.getState().load();
  return useFansStore.getState().isOpen;
};

describe('the switch of the fans', () => {
  it('follows the server each time it is read, and keeps its answer offline', async () => {
    isFansOpen.mockResolvedValueOnce(false);
    expect(await load()).toBe(false);
    isFansOpen.mockResolvedValueOnce(true);
    expect(await load()).toBe(true);
    isFansOpen.mockRejectedValueOnce(new Error('offline'));
    expect(await load()).toBe(true);
    isFansOpen.mockResolvedValueOnce(false);
    expect(await load()).toBe(false);
  });
});
