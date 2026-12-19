/**
 * Fitting room: contract between the interface and whatever turns a photo of the person and a
 * photo of a garment into an approximate picture. The interface only knows a generator and the
 * route it uses; this build ships the simulation, which sends nothing anywhere.
 */

export const TRY_ON_ERROR_CODES = [
  /** This build has no route for the fitting room; nothing was sent. */
  'not-configured',
  /** One of the two photos could not be read or is not an accepted image; nothing was sent. */
  'image',
  /** The person's allowance or the shared budget is used up. */
  'quota',
  /** The session ended or the account no longer exists; signing in again fixes it. */
  'auth',
  /** The editor declined to produce a picture from these photos. */
  'rejected',
  /** No answer in time. The operation may still finish on the other side. */
  'timeout',
  /** The service could not be reached, or its answer was lost on the way. */
  'network',
  /** Cancelled by the person. The operation may still finish on the other side. */
  'aborted',
  /** The answer was not a usable picture. */
  'response',
  /** The picture was made but its answer never arrived, and the service does not keep it. */
  'lost',
  /** Any other refusal. */
  'server',
] as const;
export type TryOnErrorCode = (typeof TRY_ON_ERROR_CODES)[number];

/**
 * Carries a code for the interface to word; the message is only for logs and tests. `keep` says
 * whether asking again may reuse the operation key; by default it follows the code.
 */
export class TryOnError extends Error {
  public readonly keep: boolean;
  constructor(
    public readonly code: TryOnErrorCode,
    message: string = code,
    keep: boolean = keepsOperation(code),
  ) {
    super(message);
    this.name = 'TryOnError';
    this.keep = keep;
  }
}

/**
 * After these the picture may already exist (and be paid for) on the other side, so asking again
 * for the same two photos repeats the operation key and can recover it instead of making another.
 */
const RECOVERABLE: readonly TryOnErrorCode[] = [
  'timeout',
  'network',
  'aborted',
];
export function keepsOperation(code: TryOnErrorCode): boolean {
  return RECOVERABLE.includes(code);
}

/**
 * Where the two photos go. The confirmation screen is written from this value, so a new
 * processor or retention cannot ship behind the previous notice.
 */
export interface TryOnRoute {
  /** True when the result is not a generated picture. */
  simulated: boolean;
  /** True when the photos leave the phone for the app's service, which needs a session. */
  sends: boolean;
  /** Who receives both photos, in the order they travel. Empty when nobody else does. */
  processors: readonly string[];
  /** Days a processor may keep the photos; 0 when they are dropped after answering. */
  retentionDays: number;
}

export const SIMULATED_ROUTE: TryOnRoute = {
  simulated: true,
  sends: false,
  processors: [],
  retentionDays: 0,
};

export interface TryOnInput {
  /** Identifies one pair of photos, so a repeated request is not generated or charged twice. */
  operationId: string;
  personUri: string;
  garmentUri: string;
  /** A whole look, one garment per part, in one picture. Its first one is `garmentUri`. */
  garmentUris?: string[];
}

export interface TryOnResult {
  imageUri: string;
  /** True when `imageUri` is the person's own photo and the interface must say so. */
  simulated: boolean;
}

export type TryOnProgress = 'preparing' | 'sending' | 'reading';
export type TryOnGenerator = (
  input: TryOnInput,
  signal: AbortSignal,
  onProgress?: (stage: TryOnProgress) => void,
) => Promise<TryOnResult>;

/** 22 characters from the alphabet an `Idempotency-Key` header accepts. */
export function createOperationId(random: () => number = Math.random): string {
  const alphabet =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let id = 'tryon-';
  for (let index = 0; index < 16; index += 1)
    id += alphabet[Math.floor(random() * alphabet.length) % alphabet.length];
  return id;
}

const SIMULATED_FAILURES: readonly TryOnErrorCode[] = TRY_ON_ERROR_CODES.filter(
  (code) => code !== 'aborted',
);

/** A failure to rehearse in development, such as `?tryon=timeout` on web. */
export function simulatedFailure(value: unknown): TryOnErrorCode | undefined {
  return SIMULATED_FAILURES.find((code) => code === value);
}

/**
 * Development stand-in for the real editor. It waits like a slow request, honors cancellation
 * and answers with the person's own photo, marked as simulated. `fail` rehearses an error.
 */
export function createSimulatedTryOn({
  delayMs = 1800,
  fail,
}: { delayMs?: number; fail?: TryOnErrorCode } = {}): TryOnGenerator {
  return (input, signal) =>
    new Promise((resolve, reject) => {
      if (signal.aborted) {
        reject(new TryOnError('aborted'));
        return;
      }
      const timer = setTimeout(() => {
        signal.removeEventListener('abort', onAbort);
        if (fail) reject(new TryOnError(fail));
        else resolve({ imageUri: input.personUri, simulated: true });
      }, delayMs);
      function onAbort() {
        clearTimeout(timer);
        reject(new TryOnError('aborted'));
      }
      signal.addEventListener('abort', onAbort, { once: true });
    });
}

/**
 * The fitting room's own switch: turning it on never enables another AI feature. A verified
 * route from the service wins; without one, a development build rehearses with the simulation
 * and a store or TestFlight build shows no entry to the fitting room.
 */
export function tryOnRoute(
  remote: TryOnRoute | undefined,
  development: boolean = typeof __DEV__ !== 'undefined' && __DEV__,
): TryOnRoute | undefined {
  if (remote) return remote;
  return development ? SIMULATED_ROUTE : undefined;
}
