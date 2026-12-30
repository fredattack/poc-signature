const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '');

/** Without an API to keep the addresses, the page does not ask for any. */
export const isWaitlistOpen = Boolean(apiUrl);

export type WaitlistResult = 'joined' | 'invalid' | 'busy' | 'failed';

export const joinWaitlist = async (email: string): Promise<WaitlistResult> => {
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'invalid';

  try {
    const response = await fetch(`${apiUrl}/api/v1/waitlist`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-Language': document.documentElement.lang,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    if (response.ok) return 'joined';
    if (response.status === 422) return 'invalid';
    return response.status === 429 ? 'busy' : 'failed';
  } catch {
    return 'failed';
  }
};
