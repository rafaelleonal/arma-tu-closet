import { resolveAiApiUrl } from './client';
import {
  stylistInput,
  stylistOutput,
  type StylistInput,
  type StylistOutput,
} from './stylistContract';

export const STYLIST_TIMEOUT_MS = 50_000;

export const STYLIST_ERROR_CODES = [
  /** No AI address for this build or site; nothing was sent. */
  'configuration',
  /** The request does not satisfy the contract; nothing was sent. */
  'invalid-input',
  /** The local server runs without a stylist provider (503). */
  'not-configured',
  /** Shared request budget or concurrency reached (429). */
  'rate-limited',
  /** No answer within 50 s, from the client or the server (504). */
  'timeout',
  /** Cancelled through the caller's AbortSignal. */
  'aborted',
  /** The server could not be reached. */
  'network',
  /** The answer broke the contract, or the provider failed or broke it on the server (502). */
  'response',
  /** Any other refusal from the server (400, 403, 413, 415, 500). */
  'server',
] as const;
export type StylistErrorCode = (typeof STYLIST_ERROR_CODES)[number];

/** Carries a code for the interface to word; the message is only for logs and tests. */
export class StylistError extends Error {
  constructor(
    public readonly code: StylistErrorCode,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'StylistError';
  }
}

function codeForStatus(status: number): StylistErrorCode {
  if (status === 503) return 'not-configured';
  if (status === 429) return 'rate-limited';
  if (status === 504) return 'timeout';
  if (status === 502) return 'response';
  return 'server';
}

/** Asks the local proxy for looks. Resolve the indices with `resolveStylistProposal`. */
export async function askStylist(
  input: StylistInput,
  platform: string,
  hostname?: string,
  fetchImpl: typeof fetch = fetch,
  signal?: AbortSignal,
): Promise<StylistOutput> {
  let url: string;
  try {
    url = resolveAiApiUrl(
      platform,
      process.env.EXPO_PUBLIC_AI_API_URL,
      hostname,
    ).replace(/garment-analysis$/, 'stylist');
  } catch {
    throw new StylistError('configuration', 'Stylist URL is not configured.');
  }
  const parsed = stylistInput.safeParse(input);
  if (!parsed.success)
    throw new StylistError('invalid-input', 'Stylist request is invalid.');
  if (signal?.aborted)
    throw new StylistError('aborted', 'Stylist request was cancelled.');
  const controller = new AbortController();
  let stop: StylistError | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let onAbort: (() => void) | undefined;
  const stopped = new Promise<never>((_, reject) => {
    const halt = (error: StylistError) => {
      stop = error;
      controller.abort();
      reject(error);
    };
    onAbort = () =>
      halt(new StylistError('aborted', 'Stylist request was cancelled.'));
    signal?.addEventListener('abort', onAbort, { once: true });
    timer = setTimeout(
      () => halt(new StylistError('timeout', 'Stylist took too long.')),
      STYLIST_TIMEOUT_MS,
    );
  });
  const request = async () => {
    let response: Response;
    try {
      response = await fetchImpl(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
        signal: controller.signal,
      });
    } catch {
      throw stop ?? new StylistError('network', 'Stylist is unreachable.');
    }
    if (!response.ok)
      throw new StylistError(
        codeForStatus(response.status),
        `Stylist answered ${response.status}.`,
        response.status,
      );
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      throw stop ?? new StylistError('response', 'Stylist sent invalid JSON.');
    }
    const output = stylistOutput.safeParse(body);
    if (!output.success)
      throw new StylistError('response', 'Stylist broke the contract.');
    return output.data;
  };
  try {
    return await Promise.race([request(), stopped]);
  } finally {
    clearTimeout(timer);
    if (onAbort) signal?.removeEventListener('abort', onAbort);
  }
}
