import type { TranslationKey } from '@/i18n';
import { ApiError } from '@/services/cloud/api';

/** A code as the server writes it, whatever the keyboard adds. */
export const tidyCode = (typed: string): string =>
  typed.toUpperCase().replace(/[^A-Z0-9]/g, '');

/** What to say when a code opened nothing. */
export const codeErrorKey = (error: unknown): TranslationKey => {
  if (!(error instanceof ApiError)) {
    return 'account.failed';
  }
  if (error.status === 0) {
    return 'code.offline';
  }
  if (error.status === 429) {
    return 'account.tooMany';
  }
  switch (error.code) {
    case 'code_used':
      return 'code.used';
    case 'already_plus':
      return 'code.already';
    case 'code_unknown':
      return 'code.unknown';
    default:
      return error.status === 422 ? 'code.unknown' : 'account.failed';
  }
};
