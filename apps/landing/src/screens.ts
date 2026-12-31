import { locale, type Locale } from './i18n';
import pressDe from './assets/screens/de/press.webp';
import signDe from './assets/screens/de/sign.webp';
import smileDe from './assets/screens/de/smile.webp';
import pressEn from './assets/screens/en/press.webp';
import signEn from './assets/screens/en/sign.webp';
import smileEn from './assets/screens/en/smile.webp';
import pressEs from './assets/screens/es/press.webp';
import signEs from './assets/screens/es/sign.webp';
import smileEs from './assets/screens/es/smile.webp';
import pressFr from './assets/screens/fr/press.webp';
import signFr from './assets/screens/fr/sign.webp';
import smileFr from './assets/screens/fr/smile.webp';
import pressIt from './assets/screens/it/press.webp';
import signIt from './assets/screens/it/sign.webp';
import smileIt from './assets/screens/it/smile.webp';
import pressNl from './assets/screens/nl/press.webp';
import signNl from './assets/screens/nl/sign.webp';
import smileNl from './assets/screens/nl/smile.webp';

/** The app screens of the three steps, 640 x 1385 pixels. */
const all: Record<Locale, Record<'press' | 'smile' | 'sign', string>> = {
  fr: { press: pressFr, smile: smileFr, sign: signFr },
  en: { press: pressEn, smile: smileEn, sign: signEn },
  nl: { press: pressNl, smile: smileNl, sign: signNl },
  it: { press: pressIt, smile: smileIt, sign: signIt },
  de: { press: pressDe, smile: smileDe, sign: signDe },
  es: { press: pressEs, smile: smileEs, sign: signEs },
};

export const screens = all[locale];
