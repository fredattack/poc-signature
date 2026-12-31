// Facebook and TikTok open in the browser of the phone, then come back to the app

import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
import { api } from './api';

export type BrowserLogin = 'facebook' | 'tiktok';

export interface BrowserAnswer {
  code: string;
  state: string;
  /** Known by this phone only: a code taken on its way is of no use. */
  verifier: string;
}

/** Resolves to null when the person closes the window or refuses. */
export const askInBrowser = async (
  name: BrowserLogin
): Promise<BrowserAnswer | null> => {
  const verifier = `${Crypto.randomUUID()}${Crypto.randomUUID()}`;
  const challenge = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    verifier
  );
  const result = await WebBrowser.openAuthSessionAsync(
    api.urlOf(`/auth/oauth/${name}/start?challenge=${challenge}`),
    // Where our server sends the browser at the end
    `signidol://${name}`
  );
  if (result.type !== 'success') {
    return null;
  }
  const answer = new URL(result.url).searchParams;
  const code = answer.get('code');
  const state = answer.get('state');
  return code && state ? { code, state, verifier } : null;
};
