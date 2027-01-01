import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { askGoogle } from '../google';

jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn().mockResolvedValue(true),
    signIn: jest.fn(),
    signOut: jest.fn().mockResolvedValue(null),
  },
  isSuccessResponse: ({ type }: { type: string }) => type === 'success',
}));

const answer = (response: object) =>
  jest.mocked(GoogleSignin.signIn).mockResolvedValueOnce(response as never);

describe('askGoogle', () => {
  it('gives the identity token and leaves no Google session behind', async () => {
    answer({ type: 'success', data: { idToken: 'a.b.c' } });

    await expect(askGoogle()).resolves.toBe('a.b.c');
    expect(GoogleSignin.signOut).toHaveBeenCalledTimes(1);
  });

  it('gives nothing when the person closes the window', async () => {
    answer({ type: 'cancelled', data: null });

    await expect(askGoogle()).resolves.toBeNull();
  });

  it('fails without an identity token', async () => {
    answer({ type: 'success', data: { idToken: null } });

    await expect(askGoogle()).rejects.toThrow('no identity token');
  });
});
