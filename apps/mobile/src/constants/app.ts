import { Platform } from 'react-native';
import appName from '../../app-name.json';

/** The name people read. Change it in app-name.json, nowhere else. */
export const APP_NAME = appName.name;

/**
 * The page where a code opens signIdol+. Apple refuses such a page (rule 3.1.1):
 * on an iPhone, only the builds for our own tests have it. Never set this in the
 * builds for TestFlight and the App Store.
 */
export const HAS_CODES =
  Platform.OS === 'android' || process.env.EXPO_PUBLIC_PLUS_CODE === '1';

/**
 * The ad on the wall, the offer of signIdol+ and the limit below go together.
 * Off in the stores until signIdol+ can be bought there.
 */
export const HAS_FREE_VERSION = process.env.EXPO_PUBLIC_FREE_VERSION === '1';

/**
 * The ads that pay, and the question of Google that goes with them. Without it,
 * every build shows the test ads of Google. Never open a real ad ourselves.
 */
export const HAS_REAL_ADS = process.env.EXPO_PUBLIC_REAL_ADS === '1';

/**
 * Builds to look at everything: each opening shows the ad in full page, then the
 * login page while there is no account, whatever was seen or answered before.
 * Facebook and TikTok are there, even if the server has no key for them.
 * With the test ads only, and never set in the builds of the stores.
 */
export const SHOWS_ALL =
  process.env.EXPO_PUBLIC_SHOW_ALL === '1' && !HAS_REAL_ADS;

/**
 * The ad in full page when the app opens. These numbers can be changed freely:
 * how many autographs the fan has first, the hours between two of them, and how
 * long the app waits for one, in milliseconds, before it opens without it.
 */
export const OPENING_AD = SHOWS_ALL
  ? { autographs: 0, hours: 0, wait: 10_000 }
  : { autographs: 1, hours: 24, wait: 2000 };

/** Autographs kept for free with an account. */
export const FREE_AUTOGRAPHS = 3;

/** The sentence about the meeting stays one sentence. */
export const MEMORY_LENGTH = 140;

/** Without an account, the only selfie allowed is erased after this delay. */
export const GUEST_KEEP_DAYS = 7;

export type SocialLogin = 'google' | 'facebook' | 'tiktok';

/** The name of each brand is the same in every language. */
export const SOCIAL_NAMES: Record<SocialLogin, string> = {
  google: 'Google',
  facebook: 'Facebook',
  tiktok: 'TikTok',
};

/** Facebook and TikTok stay out until they accept the app. */
export const SOCIAL_LOGINS: SocialLogin[] = [
  'google',
  ...(SHOWS_ALL || process.env.EXPO_PUBLIC_FACEBOOK === '1'
    ? ['facebook' as const]
    : []),
  ...(SHOWS_ALL || process.env.EXPO_PUBLIC_TIKTOK === '1'
    ? ['tiktok' as const]
    : []),
];

/** Public ids of the app at Google; the one for Android is never sent. */
export const GOOGLE_WEB_CLIENT_ID =
  '820559557677-qqukhq2an5argpp63s2oq0j5m75eset5.apps.googleusercontent.com';
export const GOOGLE_IOS_CLIENT_ID =
  '820559557677-gov7eg1bd63q7ik513198lin01non0ne.apps.googleusercontent.com';

export const SUPPORT_EMAIL: string | null = 'info@hddev.be';
/** Two pages of the site, in each language of the app. */
export const legalUrl = (page: 'privacy' | 'terms', language: string): string =>
  `https://signature-landing-36tlp.ondigitalocean.app/${language}/${page}/`;
