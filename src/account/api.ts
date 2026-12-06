/**
 * The account's calls to the app's API. Each one carries the session's access token; the API
 * reads who is calling from it and nothing else.
 */

export const ACCOUNT_ERROR_CODES = [
  /** The person closed the sign-in sheet. Not a failure: nothing to say. */
  'cancelled',
  /** This device cannot sign in with Apple (web, Android or an old iOS). */
  'unavailable',
  /** Deleting needs a sign-in from the last few minutes. */
  'reauth',
  /** There is no session, or the API no longer accepts it. */
  'signed-out',
  'network',
  'server',
] as const;
export type AccountErrorCode = (typeof ACCOUNT_ERROR_CODES)[number];

export class AccountError extends Error {
  constructor(
    public readonly code: AccountErrorCode,
    message: string = code,
  ) {
    super(message);
    this.name = 'AccountError';
  }
}

/** `{ code, message }` is the API's error shape; only the code is read. */
export async function apiErrorCode(
  response: Response,
): Promise<string | undefined> {
  try {
    const body: unknown = await response.json();
    return body &&
      typeof body === 'object' &&
      'code' in body &&
      typeof body.code === 'string'
      ? body.code
      : undefined;
  } catch {
    return undefined;
  }
}

export type AccountDeletion = 'deleted' | 'pending';

/**
 * Asks the API to delete the account and everything it holds. `pending` means the identity will
 * be removed by a later retry; the account is already blocked either way.
 */
export async function deleteAccount(
  apiUrl: string,
  accessToken: string,
  fetchImpl: typeof fetch = fetch,
): Promise<AccountDeletion> {
  let response: Response;
  try {
    response = await fetchImpl(`${apiUrl}/api/me`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch {
    throw new AccountError('network');
  }
  if (!response.ok) {
    const code = await apiErrorCode(response);
    if (code === 'REAUTHENTICATION_REQUIRED') throw new AccountError('reauth');
    if (response.status === 401) throw new AccountError('signed-out');
    throw new AccountError('server', code);
  }
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new AccountError('server', 'response');
  }
  const status =
    body && typeof body === 'object' && 'status' in body
      ? body.status
      : undefined;
  if (status !== 'deleted' && status !== 'pending')
    throw new AccountError('server', 'response');
  return status;
}
