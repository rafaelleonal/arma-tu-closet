import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import {
  createSimulatedTryOn,
  simulatedFailure,
  type TryOnGenerator,
  type TryOnRoute,
} from '../ai/tryOn';
import {
  photosOf,
  type TryOnSession,
  type TryOnGarment,
} from '../components/try-on/session';
import {
  keepSessionPicture,
  preparePhotoForUpload,
} from '../storage/sessionPhotos';
import { updateTryOnRoute } from './useAccount';
import { createRemoteTryOn } from '../ai/tryOnRemote';
import { cloudConfig } from '../account/config';
import { accessToken } from '../account/session';
import { capture } from '../analytics';
import { observeAttempt } from '../analytics/tryOn';

export function useAttempt(session: TryOnSession) {
  const attempt = useRef<ReturnType<typeof observeAttempt> | undefined>(
    undefined,
  );
  useEffect(() => {
    if (
      session.stage === 'compare' &&
      session.variants[session.view]?.status === 'ready'
    )
      attempt.current?.viewed();
  }, [session]);
  useEffect(() => () => attempt.current?.cancel(), []);
  return {
    start(pending: TryOnGarment[]) {
      attempt.current?.cancel();
      const count = 1 + new Set(pending.flatMap(photosOf)).size;
      attempt.current = observeAttempt(capture, count, pending.length);
      return attempt.current;
    },
    cancel: () => attempt.current?.cancel(),
  };
}

/** In development on web, `?tryon=timeout` (or another error code) rehearses that failure. */
export function developmentGenerator(): TryOnGenerator {
  const asked =
    Platform.OS === 'web' && typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('tryon')
      : null;
  return createSimulatedTryOn({ fail: simulatedFailure(asked) });
}

/** The generator for a route: the app's API when photos are sent, the simulation otherwise. */
export function generatorFor(route: TryOnRoute): TryOnGenerator {
  const config = cloudConfig();
  if (!route.sends || !config) return developmentGenerator();
  return createRemoteTryOn({
    confirmedRoute: route,
    onRouteChanged: updateTryOnRoute,
    apiUrl: config.apiUrl,
    accessToken,
    prepare: preparePhotoForUpload,
    keep: keepSessionPicture,
  });
}
