import { validateImageDataUrl } from './client';
import {
  TryOnError,
  type TryOnErrorCode,
  type TryOnGenerator,
  type TryOnRoute,
} from './tryOn';

/**
 * The fitting room against the app's API (`POST /api/try-ons`). One request per outfit, with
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
    (simulated
      ? processors.length !== 0 || retentionDays !== 0
      : processors.length < 2 || processors[0] !== 'OpenRouter') ||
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
    return await requestRoute(apiUrl, fetchImpl, signal);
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

const DATA_URL = /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]*={0,2}$/;

async function requestRoute(
  apiUrl: string,
  fetchImpl: typeof fetch,
  signal?: AbortSignal,
) {
  const response = await fetchImpl(`${apiUrl}/api/status`, {
    signal,
    cache: 'no-store',
    redirect: 'error',
  });
  return response.ok ? parseTryOnStatus(await response.json()) : undefined;
}

async function checkRoute(
  apiUrl: string,
  confirmed: TryOnRoute,
  onRouteChanged: RemoteTryOnOptions['onRouteChanged'],
  fetchImpl: typeof fetch,
  signal: AbortSignal,
) {
  const current = await requestRoute(apiUrl, fetchImpl, signal);
  if (
    !confirmed.sends ||
    !current ||
    current.simulated !== confirmed.simulated ||
    current.retentionDays !== confirmed.retentionDays ||
    current.processors.length !== confirmed.processors.length ||
    current.processors.some((name, i) => name !== confirmed.processors[i])
  ) {
    if (!signal.aborted && current) onRouteChanged?.(current);
    throw new TryOnError('not-configured', 'route-changed', true);
  }
}

export interface RemoteTryOnOptions {
  confirmedRoute: TryOnRoute;
  onRouteChanged?: (route: TryOnRoute) => void;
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

// Queue entire outfits, including the response, so multiple large JSON bodies never
// coexist. A rejected or cancelled turn must not block subsequent confirmations.
function serial(generator: TryOnGenerator): TryOnGenerator {
  let tail = Promise.resolve();
  return (...args) => {
    const turn = tail.then(() => generator(...args));
    tail = turn.then(
      () => {},
      () => {},
    );
    return turn;
  };
}

export function createRemoteTryOn({
  confirmedRoute,
  onRouteChanged,
  apiUrl,
  accessToken,
  prepare,
  keep,
  fetchImpl = fetch,
  timeoutMs = TRY_ON_TIMEOUT_MS,
}: RemoteTryOnOptions): TryOnGenerator {
  // Retain only the shared base photo. Garments can be large and change every turn.
  let base: { uri: string; data: string } | undefined;
  async function photo(uri: string, signal: AbortSignal) {
    if (signal.aborted) throw new TryOnError('aborted');
    const data = await prepare(uri);
    if (data.length - data.indexOf(',') - 1 > 4 * 1024 * 1024)
      throw new TryOnError('image');
    validateImageDataUrl(data);
    return data;
  }

  return serial(async (input, signal, onProgress) => {
    if (signal.aborted) throw new TryOnError('aborted');
    const token = await accessToken();
    if (!token) throw new TryOnError('auth', 'signed-out', true);
    let body: string;
    try {
      if (base?.uri !== input.personUri)
        base = {
          uri: input.personUri,
          data: await photo(input.personUri, signal),
        };
      const person = base.data;
      const garments: string[] = [];
      for (const uri of input.garmentUris ?? [input.garmentUri])
        garments.push(await photo(uri, signal));
      if (signal.aborted) throw new TryOnError('aborted');
      body = JSON.stringify(
        garments.length > 1
          ? { personImageDataUrl: person, garmentImageDataUrls: garments }
          : { personImageDataUrl: person, garmentImageDataUrl: garments[0] },
      );
    } catch {
      if (signal.aborted) throw new TryOnError('aborted');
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
        await checkRoute(
          apiUrl,
          confirmedRoute,
          onRouteChanged,
          fetchImpl,
          controller.signal,
        );
        if (controller.signal.aborted) throw new TryOnError('aborted');
        onProgress?.('sending');
        response = await fetchImpl(`${apiUrl}/api/try-ons`, {
          method: 'POST',
          redirect: 'error',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Idempotency-Key': input.operationId,
          },
          body,
          signal: controller.signal,
        });
      } catch (error) {
        if (timedOut) throw new TryOnError('timeout');
        if (signal.aborted) throw new TryOnError('aborted');
        if (error instanceof TryOnError) throw error;
        throw new TryOnError('network');
      }
      if (!response.ok) throw tryOnApiError(await errorCode(response));
      onProgress?.('reading');
      const { imageDataUrl, simulated } = await readPicture(response);
      if (simulated !== confirmedRoute.simulated)
        throw new TryOnError('response', 'mode', false);
      if (signal.aborted) throw new TryOnError('aborted');
      return { imageUri: await keep(imageDataUrl), simulated };
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', onAbort);
    }
  });
}
