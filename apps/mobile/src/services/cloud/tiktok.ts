// TikTok opens in the browser of the phone, then comes back to the app

import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
import { api } from './api';

/** Where our server sends the browser at the end. */
const RETURN_URL = 'signidol://tiktok';

export interface TiktokAnswer {
  code: string;
  state: string;
  /** Known by this phone only: a code taken on its way is of no use. */
  verifier: string;
}

/** Resolves to null when the person closes the window or refuses. */
export const askTiktok = async (): Promise<TiktokAnswer | null> => {
  const verifier = `${Crypto.randomUUID()}${Crypto.randomUUID()}`;
  const challenge = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    verifier
  );
  const result = await WebBrowser.openAuthSessionAsync(
    api.urlOf(`/auth/oauth/tiktok/start?challenge=${challenge}`),
    RETURN_URL
  );
  if (result.type !== 'success') {
    return null;
  }
  const answer = new URL(result.url).searchParams;
  const code = answer.get('code');
  const state = answer.get('state');
  return code && state ? { code, state, verifier } : null;
};
