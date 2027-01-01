// Client of the cloud: session kept in the keychain, renewed when it expires

import { fetch } from 'expo/fetch';
import * as SecureStore from 'expo-secure-store';
import { getLanguage } from '@/i18n';
import type { SocialLogin } from '@/constants/app';
import type { BrowserAnswer, BrowserLogin } from './browser-login';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
const SESSION_KEY = 'session';

/** Without a server, the app works on its own and says nothing of accounts. */
export const isCloudAvailable = Boolean(BASE_URL);

export interface Account {
  id: string;
  /** Facebook and TikTok give none. */
  email: string | null;
  /** Opened with one of them: the server may know no password. */
  provider?: SocialLogin;
}

/** What the server says of an account when it opens. */
export interface OpenedAccount extends Account {
  /** End of signIdol+; null without it. */
  plusUntil: string | null;
}

interface User extends Account {
  is_premium?: boolean;
  premium_expires_at?: string | null;
}

const readUser = (user: User): OpenedAccount => ({
  id: user.id,
  email: user.email,
  plusUntil: (user.is_premium && user.premium_expires_at) || null,
});

interface Session {
  accessToken: string;
  refreshToken: string;
}

interface SessionResponse {
  data: { access_token: string; refresh_token: string; user?: User };
}

export class ApiError extends Error {
  constructor(
    /** 0 when the server could not be reached. */
    readonly status: number,
    readonly fields: string[] = [],
    /** Why the server refused, when it says so. */
    readonly code?: string
  ) {
    super(`Request failed with status ${status}`);
  }
}

let session: Session | null = null;
let renewal: Promise<void> | null = null;
let onSessionLost: () => void = () => undefined;

export const setSessionLostListener = (listener: () => void) => {
  onSessionLost = listener;
};

const keepSession = async (next: Session | null): Promise<void> => {
  session = next;
  if (next) {
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(next));
  } else {
    await SecureStore.deleteItemAsync(SESSION_KEY);
  }
};

const send = async (
  path: string,
  { method = 'GET', body }: { method?: string; body?: object | FormData },
  accessToken?: string
): Promise<Response> => {
  const isForm = body instanceof FormData;
  try {
    return (await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        'Accept-Language': getLanguage(),
        ...(body && !isForm && { 'Content-Type': 'application/json' }),
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      body: isForm ? body : body && JSON.stringify(body),
    })) as unknown as Response;
  } catch {
    throw new ApiError(0);
  }
};

const read = async <T>(response: Response): Promise<T> => {
  const json = (await response.json().catch(() => null)) as
    (T & { errors?: object; code?: string }) | null;
  if (!response.ok || !json) {
    throw new ApiError(
      response.status,
      Object.keys(json?.errors ?? {}),
      json?.code
    );
  }
  return json;
};

/** The server accepts a renewal token only once: never send two at a time. */
const renewSession = (): Promise<void> => {
  renewal ??= (async () => {
    try {
      const { data } = await read<SessionResponse>(
        await send('/auth/refresh', {
          method: 'POST',
          body: { refresh_token: session?.refreshToken },
        })
      );
      await keepSession({
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        await keepSession(null);
        onSessionLost();
      }
      throw error;
    } finally {
      renewal = null;
    }
  })();
  return renewal;
};

/** Run a request, once more with a new session if the first one had expired. */
const withSession = async <T extends { status: number }>(
  run: (accessToken: string) => Promise<T>
): Promise<T> => {
  if (!session) {
    throw new ApiError(401);
  }
  const { accessToken } = session;
  const response = await run(accessToken);
  if (response.status !== 401) {
    return response;
  }
  if (session?.accessToken === accessToken) {
    await renewSession();
  }
  return run(session.accessToken);
};

const request = async <T>(
  path: string,
  options: Parameters<typeof send>[1] = {}
): Promise<T> =>
  read<T>(await withSession((token) => send(path, options, token)));

const openSession = async (
  path: string,
  credentials: object
): Promise<OpenedAccount> => {
  const { data } = await read<SessionResponse>(
    await send(path, { method: 'POST', body: credentials })
  );
  if (!data.user) {
    throw new ApiError(500);
  }
  await keepSession({
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
  });
  return readUser(data.user);
};

export const api = {
  request,
  withSession,
  urlOf: (path: string) => `${BASE_URL}${path}`,

  /** A request that answers nothing when it worked. */
  async run(path: string, method: string): Promise<void> {
    const response = await withSession((token) =>
      send(path, { method }, token)
    );
    if (!response.ok) {
      await read(response);
    }
  },

  /** A picture only this account may load. */
  imageSource: (path: string) => ({
    uri: `${BASE_URL}${path}`,
    headers: { Authorization: `Bearer ${session?.accessToken}` },
  }),

  /** Whether a session was left open on this phone. */
  async restoreSession(): Promise<boolean> {
    const stored = await SecureStore.getItemAsync(SESSION_KEY);
    session = stored ? (JSON.parse(stored) as Session) : null;
    return session !== null;
  },

  /** Asked without an account: which ads may be shown. */
  async adSwitches(): Promise<{ wall?: unknown; opening?: unknown }> {
    const { data } = await read<{ data: object }>(await send('/ads', {}));
    return data;
  },

  /** Asked without an account: whether the Fans tab exists. */
  async isFansOpen(): Promise<boolean> {
    const { data } = await read<{ data: { is_open?: unknown } }>(
      await send('/fans/switch', {})
    );
    return data.is_open === true;
  },

  login: (email: string, password: string) =>
    openSession('/auth/login', { email, password }),

  register: (email: string, password: string) =>
    openSession('/auth/register', { email, password }),

  async loginWithGoogle(identityToken: string): Promise<OpenedAccount> {
    const account = await openSession('/auth/oauth/google', {
      identity_token: identityToken,
    });
    return { ...account, provider: 'google' };
  },

  /**
   * Whether the server has the keys of this provider. Asked before the browser
   * opens, which would show an error page. Without a challenge, a provider that
   * is open answers 400.
   */
  async isLoginOpen(name: BrowserLogin): Promise<boolean> {
    return (await send(`/auth/oauth/${name}/start`, {})).status !== 404;
  },

  async loginInBrowser(
    name: BrowserLogin,
    answer: BrowserAnswer
  ): Promise<OpenedAccount> {
    const account = await openSession(`/auth/oauth/${name}`, answer);
    return { ...account, provider: name };
  },

  /** Whether the address has an account; null when the server cannot tell. */
  async isKnown(email: string): Promise<boolean | null> {
    const response = await send('/auth/email', {
      method: 'POST',
      body: { email },
    });
    if (response.status === 404) {
      return null;
    }
    const { data } = await read<{ data: { known: boolean } }>(response);
    return data.known;
  },

  async me(): Promise<OpenedAccount> {
    return readUser((await request<{ data: User }>('/me')).data);
  },

  /** One month of signIdol+ against a code. */
  async redeemCode(code: string): Promise<OpenedAccount> {
    const { data } = await request<{ data: User }>('/subscription/code', {
      method: 'POST',
      body: { code },
    });
    return readUser(data);
  },

  /** The phone forgets the session even when the server cannot be told. */
  async logout(): Promise<void> {
    const refreshToken = session?.refreshToken;
    await keepSession(null);
    if (refreshToken) {
      await send('/auth/logout', {
        method: 'POST',
        body: { refresh_token: refreshToken },
      }).catch(() => undefined);
    }
  },

  async deleteAccount(password?: string): Promise<void> {
    await request('/me', { method: 'DELETE', body: { password } });
    await keepSession(null);
  },

  async sendResetCode(email: string): Promise<void> {
    await read(
      await send('/auth/forgot-password', { method: 'POST', body: { email } })
    );
  },

  async resetPassword(
    email: string,
    code: string,
    password: string
  ): Promise<void> {
    await read(
      await send('/auth/reset-password', {
        method: 'POST',
        body: {
          email,
          token: code.trim().toUpperCase(),
          password,
          password_confirmation: password,
        },
      })
    );
  },
};
