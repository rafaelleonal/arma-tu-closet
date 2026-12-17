import { AiClientError, analyzeGarmentPhoto } from './client';
import type { GarmentSuggestion } from './contracts';

/**
 * Who receives a garment photo through the app's API, as the permission names it: OpenRouter
 * and the author of the model. The API refuses a permission given for anyone else.
 */
export const GARMENT_RECIPIENT = 'openrouter:anthropic';

/** `GET /api/status` says whether Analizar foto is on and has budget. Anything else is off. */
export function garmentAnalysisEnabled(body: unknown): boolean {
  if (!body || typeof body !== 'object' || !('features' in body)) return false;
  const features = body.features;
  if (!features || typeof features !== 'object') return false;
  const analysis =
    'garmentAnalysis' in features ? features.garmentAnalysis : undefined;
  return (
    !!analysis &&
    typeof analysis === 'object' &&
    'enabled' in analysis &&
    analysis.enabled === true
  );
}

export async function fetchGarmentAnalysisEnabled(
  apiUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  try {
    const response = await fetchImpl(`${apiUrl}/api/status`, {
      cache: 'no-store',
      redirect: 'error',
    });
    return response.ok && garmentAnalysisEnabled(await response.json());
  } catch {
    return false;
  }
}

/** 16 characters the `Idempotency-Key` header accepts, one per photo and attempt. */
function requestKey(random: () => number): string {
  const alphabet =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let key = 'garment-';
  for (let index = 0; index < 16; index += 1)
    key += alphabet[Math.floor(random() * alphabet.length) % alphabet.length];
  return key;
}

/**
 * Analyzes garment photos through the app's API with the person's session. The permission is
 * recorded once, right before the first photo this person chose to analyze; it is never asked
 * for in the background.
 */
export function createRemoteGarmentAnalysis({
  apiUrl,
  accessToken,
  fetchImpl = fetch,
  random = Math.random,
}: {
  apiUrl: string;
  accessToken: () => Promise<string | undefined>;
  fetchImpl?: typeof fetch;
  random?: () => number;
}) {
  let granted = false;
  async function grant(token: string, signal: AbortSignal) {
    let response: Response;
    try {
      response = await fetchImpl(`${apiUrl}/api/consents/garment-analysis`, {
        method: 'PUT',
        redirect: 'error',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ provider: GARMENT_RECIPIENT }),
        signal,
      });
    } catch {
      if (signal.aborted)
        throw new AiClientError('aborted', 'Análisis cancelado.');
      throw new AiClientError(
        'network',
        'No pudimos conectar con el análisis. Puedes reintentar o completar la prenda manualmente.',
      );
    }
    await response.body?.cancel().catch(() => undefined);
    if (!response.ok)
      throw new AiClientError(
        'server',
        'No pudimos guardar tu permiso para analizar. Inténtalo de nuevo.',
      );
    granted = true;
  }
  return async function analyze(
    imageDataUrl: string,
    { language, signal }: { language?: string; signal: AbortSignal },
  ): Promise<GarmentSuggestion> {
    const token = await accessToken();
    if (!token)
      throw new AiClientError(
        'server',
        'Inicia sesión con Apple para analizar la foto.',
      );
    if (!granted) await grant(token, signal);
    return analyzeGarmentPhoto(imageDataUrl, {
      apiUrl: `${apiUrl}/api/garment-analysis`,
      language,
      signal,
      timeoutMs: 60_000,
      fetchImpl,
      headers: {
        Authorization: `Bearer ${token}`,
        'Idempotency-Key': requestKey(random),
      },
    });
  };
}
