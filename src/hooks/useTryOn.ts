import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { imageMimeTypeFromBase64 } from '../ai/client';
import {
  TryOnError,
  createOperationId,
  createSimulatedTryOn,
  simulatedFailure,
  type TryOnGenerator,
  type TryOnRoute,
} from '../ai/tryOn';
import { createRemoteTryOn } from '../ai/tryOnRemote';
import { cloudConfig } from '../account/config';
import { accessToken } from '../account/session';
import {
  cameraPermission,
  launchPicker,
} from '../components/item-editor/localPhoto';
import {
  operationsFor,
  pendingGarments,
  photosOf,
  reduceTryOn,
  selectedGarments,
  sessionFiles,
  type TryOnAction,
  type TryOnSession,
} from '../components/try-on/session';
import {
  adoptSessionPhoto,
  discardSessionPhotos,
  keepSessionPicture,
  preparePhotoForUpload,
} from '../storage/sessionPhotos';
import { saveTryOnPhoto, sessionCopyOfSavedPhoto } from '../storage/tryOnPhoto';
import type { Category } from '../domain';
import { updateTryOnRoute, useTryOnRoute } from './useAccount';

export type TryOnPhotoProblem = 'camera-denied' | 'camera-blocked' | 'failed';

/** Whether this build shows the fitting room at all. */
export function useTryOnAvailable() {
  return !!useTryOnRoute();
}

/** In development on web, `?tryon=timeout` (or another error code) rehearses that failure. */
function developmentGenerator(): TryOnGenerator {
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

/**
 * Runs one fitting-room session. Choosing a photo never sends it: only `send`, called from the
 * confirmation, starts a request. Closing or unmounting cancels it and removes the session's
 * temporary pictures; an answer that arrives late is dropped.
 */
export function useTryOn(
  initial: () => TryOnSession,
  generate?: TryOnGenerator,
) {
  const [session, setSession] = useState(initial);
  const [generator] = useState(() => generate ?? developmentGenerator());
  const current = useRef(session);
  /** One per request on its way, by operation key. */
  const controllers = useRef(new Map<string, AbortController>());
  const active = useRef(true);
  const [problem, setProblem] = useState<TryOnPhotoProblem>();
  const [picking, setPicking] = useState(false);

  /** Applies a transition at once, so two quick taps see each other's result. */
  function apply(action: TryOnAction) {
    const previous = current.current;
    const next = reduceTryOn(previous, action);
    if (next === previous) return next;
    current.current = next;
    const kept = new Set(sessionFiles(next));
    void discardSessionPhotos(
      sessionFiles(previous).filter((uri) => !kept.has(uri)),
    );
    if (active.current) setSession(next);
    return next;
  }

  useEffect(() => {
    active.current = true;
    // The same map for the whole session, so the cleanup stops whatever is on its way by then.
    const requests = controllers.current;
    return () => {
      active.current = false;
      requests.forEach((controller) => controller.abort());
      void discardSessionPhotos(sessionFiles(current.current));
    };
  }, []);

  // The photo the person kept last time opens the session, so they need not take it again.
  useEffect(() => {
    if (current.current.personUri) return;
    void sessionCopyOfSavedPhoto()
      .then((uri) => {
        if (!uri) return;
        if (!active.current || current.current.personUri) {
          void discardSessionPhotos([uri]);
          return;
        }
        apply({ type: 'person', uri });
        apply({ type: 'retake' });
      })
      .catch(() => {});
    // Once, when the session opens.
  }, []);

  /** Goes on with the photo on screen and keeps it, on this phone only, for next time. */
  function keepPhoto() {
    const { personUri, originalUri } = current.current;
    if (personUri && personUri === originalUri)
      void saveTryOnPhoto(personUri).catch(() => {});
    apply({ type: 'keep-photo' });
  }

  async function pick(camera: boolean): Promise<string | undefined> {
    if (picking) return undefined;
    setProblem(undefined);
    setPicking(true);
    try {
      if (camera) {
        const permission = await cameraPermission(() => active.current);
        if (!permission) return undefined;
        if (!permission.granted) {
          setProblem(
            permission.canAskAgain ? 'camera-denied' : 'camera-blocked',
          );
          return undefined;
        }
      }
      const result = await launchPicker(camera);
      if (result.canceled) return undefined;
      const { base64, uri } = result.assets[0];
      const picked =
        Platform.OS === 'web' && base64
          ? `data:${imageMimeTypeFromBase64(base64)};base64,${base64}`
          : await adoptSessionPhoto(uri);
      if (active.current) return picked;
      void discardSessionPhotos([picked]);
      return undefined;
    } catch {
      if (active.current) setProblem('failed');
      return undefined;
    } finally {
      if (active.current) setPicking(false);
    }
  }

  async function pickPerson(camera: boolean) {
    const uri = await pick(camera);
    if (uri) replacePerson(uri);
  }

  function replacePerson(uri: string) {
    apply({ type: 'person', uri });
    apply({ type: 'retake' });
  }

  /** A garment photographed here serves this session only; it is not added to the closet. */
  async function pickGarment(
    camera: boolean,
    name: string,
    category?: Category,
  ) {
    const uri = await pick(camera);
    if (!uri) return;
    apply({
      type: 'garment-added',
      garment: {
        key: `shot:${uri}`,
        name,
        colors: [],
        photoUri: uri,
        category,
      },
    });
  }

  async function request(operationId: string, garmentUris: string[]) {
    const personUri = current.current.personUri;
    if (!personUri) return;
    const abort = new AbortController();
    controllers.current.set(operationId, abort);
    try {
      const result = await generator(
        {
          operationId,
          personUri,
          garmentUri: garmentUris[0],
          ...(garmentUris.length > 1 ? { garmentUris } : {}),
        },
        abort.signal,
      );
      if (!active.current || controllers.current.get(operationId) !== abort) {
        if (result.imageUri !== personUri)
          void discardSessionPhotos([result.imageUri]);
        return;
      }
      const after = apply({ type: 'done', operationId, result });
      // Dropped because it was cancelled or its photo changed: its picture is not kept either.
      if (!sessionFiles(after).includes(result.imageUri))
        void discardSessionPhotos([result.imageUri]);
    } catch (error) {
      if (!active.current || controllers.current.get(operationId) !== abort)
        return;
      if (error instanceof TryOnError)
        apply({
          type: 'failed',
          operationId,
          code: error.code,
          keep: error.keep,
        });
      else apply({ type: 'failed', operationId, code: 'server', keep: false });
    } finally {
      if (controllers.current.get(operationId) === abort)
        controllers.current.delete(operationId);
    }
  }

  /** One confirmation sends every chosen garment that has no picture yet, each on its own. */
  function send() {
    const before = current.current;
    if (before.stage !== 'confirm' || !before.personUri) return;
    const operations = operationsFor(before, createOperationId);
    apply({ type: 'send', operations });
    for (const garment of selectedGarments(before)) {
      const operationId = operations[garment.key];
      if (operationId) void request(operationId, photosOf(garment));
    }
  }

  /** Stops waiting. Each request keeps its key, so sending the same pair again can recover it. */
  function cancel() {
    const waiting = pendingGarments(current.current).flatMap((garment) => {
      const variant = current.current.variants[garment.key];
      return variant?.status === 'pending' ? [variant.operationId] : [];
    });
    controllers.current.forEach((controller) => controller.abort());
    controllers.current.clear();
    for (const operationId of waiting)
      apply({ type: 'failed', operationId, code: 'aborted' });
  }

  return {
    session,
    problem,
    picking,
    pickPerson,
    replacePerson,
    keepPhoto,
    pickGarment,
    send,
    cancel,
    dispatch: apply,
  };
}
