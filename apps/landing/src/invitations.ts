const apiUrl = import.meta.env.VITE_INVITATIONS_API_URL?.replace(/\/+$/, '');

/** Without an API to keep the codes, the logo hides nothing. */
export const hasInvitations = Boolean(apiUrl);

export interface Invitation {
  id: number;
  code: string;
  used_at: string | null;
}

export type InvitationError = 'wrong' | 'busy' | 'failed';

/** The API checks the password at each call: the page never knows the codes. */
const call = async <T>(
  password: string,
  path = '',
  init?: RequestInit
): Promise<T | InvitationError> => {
  try {
    const response = await fetch(`${apiUrl}/api/v1/invitations${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${password}`,
        'Content-Type': 'application/json',
      },
    });
    if (response.ok) return (await response.json()).data;
    if (response.status === 401) return 'wrong';
    return response.status === 429 ? 'busy' : 'failed';
  } catch {
    // Also when the password has letters that a header cannot carry
    return 'failed';
  }
};

export const listInvitations = (password: string) =>
  call<Invitation[]>(password);

export const markInvitation = (password: string, id: number, used: boolean) =>
  call<Invitation>(password, `/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ used }),
  });
