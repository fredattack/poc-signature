import * as WebBrowser from 'expo-web-browser';
import { askInBrowser } from '../browser-login';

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

describe('askInBrowser', () => {
  it('gives the code with the secret that never left the phone', async () => {
    answer({
      type: 'success',
      url: 'signidol://tiktok?code=a%2Ab&state=s.1.x',
    });

    await expect(askInBrowser('tiktok')).resolves.toEqual({
      code: 'a*b',
      state: 's.1.x',
      verifier: 'secretsecret',
    });
    expect(WebBrowser.openAuthSessionAsync).toHaveBeenCalledWith(
      'https://server/auth/oauth/tiktok/start?challenge=hash',
      'signidol://tiktok'
    );
  });

  it('opens Facebook the same way', async () => {
    // Facebook adds this end to the address by itself
    answer({
      type: 'success',
      url: 'signidol://facebook?code=ab&state=s.1.x#_=_',
    });

    await expect(askInBrowser('facebook')).resolves.toMatchObject({
      code: 'ab',
      state: 's.1.x',
    });
    expect(WebBrowser.openAuthSessionAsync).toHaveBeenLastCalledWith(
      'https://server/auth/oauth/facebook/start?challenge=hash',
      'signidol://facebook'
    );
  });

  it('gives nothing when the person refuses or closes the window', async () => {
    answer({ type: 'success', url: 'signidol://tiktok?error=refused' });
    await expect(askInBrowser('tiktok')).resolves.toBeNull();

    answer({ type: 'cancel' });
    await expect(askInBrowser('tiktok')).resolves.toBeNull();
  });
});
