import * as WebBrowser from 'expo-web-browser';
import { askTiktok } from '../tiktok';

jest.mock('expo-web-browser', () => ({ openAuthSessionAsync: jest.fn() }));
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  randomUUID: () => 'secret',
  digestStringAsync: jest.fn().mockResolvedValue('hash'),
}));
jest.mock('../api', () => ({
  api: { urlOf: (path: string) => `https://server${path}` },
}));

const answer = (result: object) =>
  jest
    .mocked(WebBrowser.openAuthSessionAsync)
    .mockResolvedValueOnce(result as never);

describe('askTiktok', () => {
  it('gives the code with the secret that never left the phone', async () => {
    answer({
      type: 'success',
      url: 'signidol://tiktok?code=a%2Ab&state=s.1.x',
    });

    await expect(askTiktok()).resolves.toEqual({
      code: 'a*b',
      state: 's.1.x',
      verifier: 'secretsecret',
    });
    expect(WebBrowser.openAuthSessionAsync).toHaveBeenCalledWith(
      'https://server/auth/oauth/tiktok/start?challenge=hash',
      'signidol://tiktok'
    );
  });

  it('gives nothing when the person refuses or closes the window', async () => {
    answer({ type: 'success', url: 'signidol://tiktok?error=refused' });
    await expect(askTiktok()).resolves.toBeNull();

    answer({ type: 'cancel' });
    await expect(askTiktok()).resolves.toBeNull();
  });
});
