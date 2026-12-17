import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { cloudConfig } from '../account/config';
import { accessToken, signInWithApple } from '../account/session';
import { analyzeGarmentPhoto, resolveAiApiUrl } from '../ai/client';
import type { GarmentSuggestion } from '../ai/contracts';
import {
  createRemoteGarmentAnalysis,
  fetchGarmentAnalysisEnabled,
} from '../ai/garmentRemote';
import {
  localPhotoDataUrl,
  photoAnalysisAvailable,
} from '../components/item-editor/localPhoto';
import { preparePhotoForUpload } from '../storage/sessionPhotos';
import { useAccount } from './useAccount';

/** What `GET /api/status` said about Analizar foto, read once per launch. */
let enabled = false;
let asked = false;
const listeners = new Set<() => void>();
let remote: ReturnType<typeof createRemoteGarmentAnalysis> | undefined;

function ask(apiUrl: string) {
  if (asked) return;
  asked = true;
  void fetchGarmentAnalysisEnabled(apiUrl).then((value) => {
    enabled = value;
    listeners.forEach((listener) => listener());
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const current = () => enabled;

/**
 * Analizar foto, either through the local development server or through the app's API. The API
 * needs a session, so only a device that can sign in with Apple offers it. Nothing is sent until
 * the person taps the action.
 */
export function useGarmentAnalysis() {
  const { appleAvailable } = useAccount();
  const apiUrl = cloudConfig()?.apiUrl;
  const on = useSyncExternalStore(subscribe, current, current);
  useEffect(() => {
    if (appleAvailable && apiUrl) ask(apiUrl);
  }, [appleAvailable, apiUrl]);
  const local = photoAnalysisAvailable();
  const cloud = !local && !!apiUrl && appleAvailable && on;
  return {
    available: local || cloud,
    /** Whether the photo goes to the app's API, which names other recipients. */
    cloud,
    async analyze(
      uri: string,
      options: { language: string; signal: AbortSignal },
    ): Promise<GarmentSuggestion> {
      if (local || !apiUrl)
        return analyzeGarmentPhoto(await localPhotoDataUrl(uri), {
          ...options,
          apiUrl: resolveAiApiUrl(
            Platform.OS,
            process.env.EXPO_PUBLIC_AI_API_URL,
            Platform.OS === 'web' ? window.location.hostname : undefined,
          ),
        });
      if (!(await accessToken())) await signInWithApple();
      remote ??= createRemoteGarmentAnalysis({ apiUrl, accessToken });
      // Reduced and re-encoded on the phone: no location or other metadata leaves with it.
      return remote(await preparePhotoForUpload(uri), options);
    },
  };
}
