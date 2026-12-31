import { locale, type Locale } from './i18n';
import pressFr from './assets/screens/fr/press.webp';
import signFr from './assets/screens/fr/sign.webp';
import smileFr from './assets/screens/fr/smile.webp';

/** The app screens of the three steps, 640 x 1385 pixels. */
const all: Record<Locale, Record<'press' | 'smile' | 'sign', string>> = {
  fr: { press: pressFr, smile: smileFr, sign: signFr },
};

export const screens = all[locale];
