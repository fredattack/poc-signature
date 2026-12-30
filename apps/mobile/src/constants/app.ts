import appName from '../../app-name.json';

/** The name people read. Change it in app-name.json, nowhere else. */
export const APP_NAME = appName.name;

/** Without an account, the only selfie allowed is erased after this delay. */
export const GUEST_KEEP_DAYS = 7;

/**
 * Not open yet: each one needs an access of its own (developer accounts, a
 * public address, a page online). Until then, the app says so.
 */
export const SOCIAL_LOGINS = ['google', 'apple', 'tiktok'] as const;
export const SUPPORT_EMAIL: string | null = null;
export const TERMS_URL: string | null = null;
