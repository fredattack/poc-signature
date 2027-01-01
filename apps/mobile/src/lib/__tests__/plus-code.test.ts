import { ApiError } from '@/services/cloud/api';
import { codeErrorKey, tidyCode } from '../plus-code';

jest.mock('expo/fetch', () => ({ fetch: jest.fn() }));
jest.mock('expo-secure-store', () => ({}));

describe('code of signIdol+', () => {
  it('forgets what the keyboard adds', () => {
    expect(tidyCode(' abcd-2345 efgh\n')).toBe('ABCD2345EFGH');
  });

  it('says why the code opened nothing', () => {
    const say = (status: number, code?: string) =>
      codeErrorKey(new ApiError(status, [], code));
    expect(say(422, 'code_used')).toBe('code.used');
    expect(say(422, 'code_unknown')).toBe('code.unknown');
    expect(say(422)).toBe('code.unknown');
    expect(say(429)).toBe('account.tooMany');
    expect(say(0)).toBe('code.offline');
    expect(say(500)).toBe('account.failed');
  });
});
