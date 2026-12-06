import {
  TryOnError,
  type TryOnErrorCode,
  type TryOnGenerator,
  type TryOnRoute,
} from './tryOn';

/**
 * The fitting room against the app's API (`POST /api/try-ons`). One request per garment, with
 * the session's token and the operation key as `Idempotency-Key`. The API keeps no picture: an
 * answer that is lost on the way cannot be asked for again, only made again.
 */

/** The API waits up to two minutes for the editor; a little more here, so it answers first. */
export const TRY_ON_TIMEOUT_MS = 150_000;

/**
 * Reads `features.tryOn` from `GET /api/status`. A route counts only when the switch is on and,
 * unless the service only simulates, it names who receives the photos and for how long, since
 * the confirmation is written from it.
 */
export function parseTryOnStatus(body: unknown): TryOnRoute | undefined {
  if (!body || typeof body !== 'object' || !('features' in body))
    return undefined;
  const features = body.features;
  if (!features || typeof features !== 'object' || !('tryOn' in features))
    return undefined;
  const tryOn = features.tryOn;
  if (!tryOn || typeof tryOn !== 'object') return undefined;
  if (!('enabled' in tryOn) || tryOn.enabled !== true) return undefined;
  const route = 'route' in tryOn ? tryOn.route : undefined;
  if (!route || typeof route !== 'object') return undefined;
  const { simulated, processors, retentionDays } = route as Record<
    string,
    unknown
  >;
  if (
    typeof simulated !== 'boolean' ||
    !Array.isArray(processors) ||
    (!simulated && !processors.length) ||
    !processors.every((name) => typeof name === 'string' && name.trim()) ||
    typeof retentionDays !== 'number' ||
    !Number.isInteger(retentionDays) ||
    retentionDays < 0
  )
    return undefined;
  return {
    simulated,
    sends: true,
    processors: processors.map((name: string) => name.trim()),
    retentionDays,
  };
}

/** The route this build would use now, or undefined if the API is off or unreachable. */
export async function fetchTryOnRoute(
  apiUrl: string,
  fetchImpl: typeof fetch = fetch,
  signal?: AbortSignal,
): Promise<TryOnRoute | undefined> {
  try {
    const response = await fetchImpl(`${apiUrl}/api/status`, { signal });
    if (!response.ok) return undefined;
    return parseTryOnStatus(await response.json());
  } catch {
    return undefined;
  }
}

/**
 * What each API error means here, and whether the operation key may be used again. A key the
 * API already spent (it answered, or the editor failed or ran out of time) must be replaced, or
 * the next attempt only gets `ALREADY_PROCESSED`.
 */
const API_ERRORS: Record<string, [TryOnErrorCode, boolean]> = {
  FEATURE_DISABLED: ['not-configured', true],
  SERVICE_UNAVAILABLE: ['not-configured', true],
  AUTH_REQUIRED: ['auth', true],
  ACCOUNT_DELETED: ['auth', false],
  IMAGE_INVALID: ['image', false],
  IMAGE_TOO_LARGE: ['image', false],
  PAYLOAD_TOO_LARGE: ['image', false],
  VALIDATION_FAILED: ['image', false],
  QUOTA_EXCEEDED: ['quota', true],
  AI_BUDGET_EXHAUSTED: ['quota', true],
  RATE_LIMITED: ['quota', true],
  TOO_MANY_REQUESTS: ['quota', true],
  TRY_ON_REJECTED: ['rejected', false],
  AI_TIMEOUT: ['timeout', false],
  // The first attempt is still running there: the same key will learn how it ended.
  REQUEST_IN_PROGRESS: ['timeout', true],
  ALREADY_PROCESSED: ['lost', false],
  TRY_ON_RESPONSE_INVALID: ['response', false],
};

export function tryOnApiError(code: string | undefined): TryOnError {
  const [mapped, keep] = (code && API_ERRORS[code]) || ['server', false];
  return new TryOnError(mapped, code ?? mapped, keep);
}

const DATA_URL = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

export interface RemoteTryOnOptions {
  apiUrl: string;
  /** The session's access token, or undefined when signed out. */
  accessToken: () => Promise<string | undefined>;
  /** Reduces and re-encodes a photo on the phone, as a `data:image/jpeg;base64,…` URL. */
  prepare: (uri: string) => Promise<string>;
  /** Keeps a returned picture where the session can show and later remove it. */
  keep: (dataUrl: string) => Promise<string>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

async function errorCode(response: Response): Promise<string | undefined> {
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

async function readPicture(response: Response) {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new TryOnError('response', 'json', false);
  }
  const { imageDataUrl, simulated } = (body ?? {}) as Record<string, unknown>;
  if (
    typeof imageDataUrl !== 'string' ||
    !DATA_URL.test(imageDataUrl) ||
    typeof simulated !== 'boolean'
  )
    throw new TryOnError('response', 'shape', false);
  return { imageDataUrl, simulated };
}

/**
 * Builds the generator for a real route. Each photo is prepared once per session, however many
 * garments are tried on it. A failure while preparing sends nothing.
 */
export function createRemoteTryOn({
  apiUrl,
  accessToken,
  prepare,
  keep,
  fetchImpl = fetch,
  timeoutMs = TRY_ON_TIMEOUT_MS,
}: RemoteTryOnOptions): TryOnGenerator {
  const prepared = new Map<string, Promise<string>>();
  const photo = (uri: string) => {
    let pending = prepared.get(uri);
    if (!pending) {
      pending = prepare(uri);
      prepared.set(uri, pending);
      pending.catch(() => prepared.delete(uri));
    }
    return pending;
  };

  return async (input, signal) => {
    if (signal.aborted) throw new TryOnError('aborted');
    const token = await accessToken();
    if (!token) throw new TryOnError('auth', 'signed-out', true);
    let body: string;
    try {
      const [person, garment] = await Promise.all([
        photo(input.personUri),
        photo(input.garmentUri),
      ]);
      body = JSON.stringify({
        personImageDataUrl: person,
        garmentImageDataUrl: garment,
      });
    } catch {
      throw new TryOnError('image', 'prepare', true);
    }
    if (signal.aborted) throw new TryOnError('aborted');

    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    const onAbort = () => controller.abort();
    signal.addEventListener('abort', onAbort, { once: true });
    try {
      let response: Response;
      try {
        response = await fetchImpl(`${apiUrl}/api/try-ons`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Idempotency-Key': input.operationId,
          },
          body,
          signal: controller.signal,
        });
      } catch {
        if (timedOut) throw new TryOnError('timeout');
        if (signal.aborted) throw new TryOnError('aborted');
        throw new TryOnError('network');
      }
      if (!response.ok) throw tryOnApiError(await errorCode(response));
      const { imageDataUrl, simulated } = await readPicture(response);
      return { imageUri: await keep(imageDataUrl), simulated };
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', onAbort);
    }
  };
}
