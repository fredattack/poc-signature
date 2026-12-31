import { fetch } from 'expo/fetch';
import * as SecureStore from 'expo-secure-store';
import { api, setSessionLostListener } from '../api';

jest.mock('expo/fetch', () => ({ fetch: jest.fn() }));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
}));

const mockFetch = fetch as unknown as jest.Mock<
  Promise<unknown>,
  [string, { headers: Record<string, string> }]
>;
const answer = (status: number, body: object = {}) => ({
  ok: status < 400,
  status,
  json: () => Promise.resolve(body),
});

/** A server that knows one valid access token. */
const serve = (refresh: () => ReturnType<typeof answer>) =>
  mockFetch.mockImplementation((url, { headers }) => {
    if (url.endsWith('/auth/refresh')) {
      return Promise.resolve(refresh());
    }
    return Promise.resolve(
      headers.Authorization === 'Bearer new'
        ? answer(200, { data: { id: '1', email: 'a@b.test' } })
        : answer(401)
    );
  });

describe('session', () => {
  beforeEach(async () => {
    mockFetch.mockReset();
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(
      JSON.stringify({ accessToken: 'old', refreshToken: 'renew' })
    );
    await api.restoreSession();
  });

  it('is renewed once, even for several requests', async () => {
    const refresh = jest.fn(() =>
      answer(200, { data: { access_token: 'new', refresh_token: 'renew2' } })
    );
    serve(refresh);
    const accounts = await Promise.all([api.me(), api.me()]);

    expect(accounts[1]?.email).toBe('a@b.test');
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('is lost when the server refuses to renew it', async () => {
    const onLost = jest.fn();
    setSessionLostListener(onLost);
    serve(() => answer(422));

    await expect(api.me()).rejects.toMatchObject({ status: 422 });
    expect(onLost).toHaveBeenCalledTimes(1);
  });

  it('survives a server that does not answer', async () => {
    const onLost = jest.fn();
    setSessionLostListener(onLost);
    mockFetch.mockRejectedValue(new Error('offline'));

    await expect(api.me()).rejects.toMatchObject({ status: 0 });
    expect(onLost).not.toHaveBeenCalled();
  });
});

describe('isKnown', () => {
  it('says whether the address has an account', async () => {
    mockFetch.mockResolvedValueOnce(answer(200, { data: { known: true } }));
    await expect(api.isKnown('a@b.test')).resolves.toBe(true);
  });

  it('says nothing when the server is older than the app', async () => {
    mockFetch.mockResolvedValueOnce(answer(404));
    await expect(api.isKnown('a@b.test')).resolves.toBeNull();
  });
});
