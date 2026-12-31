import { type TranslationKey } from '@/i18n';
import { ApiError } from '@/services/cloud/api';

/** What to tell the person; `refused` explains what the server turned down. */
export const accountErrorKey = (
  error: unknown,
  refused: TranslationKey
): TranslationKey => {
  if (!(error instanceof ApiError)) {
    return 'account.failed';
  }
  switch (error.status) {
    case 0:
      return 'account.offline';
    case 422:
      return refused;
    case 429:
      return 'account.tooMany';
    default:
      return 'account.failed';
  }
};

/** The same for Google, Facebook and TikTok, which the server may not have. */
export const socialErrorKey = (error: unknown): TranslationKey =>
  error instanceof ApiError && error.status === 404
    ? 'account.socialClosed'
    : accountErrorKey(error, 'account.socialRefused');

export const isEmail = (text: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());

export const MIN_PASSWORD_LENGTH = 8;
