import { useCallback, useEffect, useRef, useState } from 'react';
import { useTryOnPicker } from './useTryOnPicker';
import {
  TryOnError,
  createOperationId,
  type TryOnGenerator,
} from '../ai/tryOn';
import { developmentGenerator, useAttempt } from './tryOnGeneration';

import { hasFittings } from '../storage/tryOnLibrary';
import { useFittingLibrary } from './useFittingLibrary';
import {
  operationsFor,
  pendingGarments,
  photosOf,
  reduceTryOn,
  selectedGarments,
  sessionFiles,
  type TryOnAction,
  type TryOnGarment,
  type TryOnSession,
} from '../components/try-on/session';
import { discardSessionPhotos } from '../storage/sessionPhotos';
import { ownedSessionFiles } from '../components/try-on/queries';

import type { Category } from '../domain';
import { useTryOnRoute } from './useAccount';
export type TryOnPhotoProblem = 'camera-denied' | 'camera-blocked' | 'failed';

/** Whether this build shows the fitting room at all. */
export function useTryOnAvailable() {
  const route = useTryOnRoute();
  const [local, setLocal] = useState(false);
  useEffect(() => {
    if (!route) void hasFittings().then(setLocal);
  }, [route]);
  return !!route || local;
}

/**
 * Runs one fitting-room session. Choosing a photo never sends it: only `send`, called from the
 * confirmation, starts a request. Closing or unmounting cancels it and removes the session's
 * temporary pictures; an answer that arrives late is dropped.
 */
export function useTryOn(
  initial: () => TryOnSession,
  generate?: TryOnGenerator,
  itemId?: string,
  intent?: import('../components/try-on/intent').TodayIntent,
  /** `ephemeral` neither recalls nor remembers results; the person's photo is still kept. */
  options?: { ephemeral?: boolean; protectedUris?: string[] },
) {
  const [session, setSession] = useState(initial);
  const [protectedUris] = useState(() => new Set(options?.protectedUris));
  const discard = useCallback(
    (uris: string[]) =>
      discardSessionPhotos(ownedSessionFiles(uris, protectedUris)),
    [protectedUris],
  );
  const [generator] = useState(() => generate ?? developmentGenerator());
  const current = useRef(session);
  /** One per request on its way, by operation key. */
  const controllers = useRef(new Map<string, AbortController>());
  const active = useRef(true);
  const attempt = useAttempt(session);
  const { pick, picking, problem } = useTryOnPicker(active);

  /** Applies a transition at once, so two quick taps see each other's result. */
  function apply(action: TryOnAction) {
    const previous = current.current;
    return publish(previous, reduceTryOn(previous, action));
  }
  function publish(previous: TryOnSession, next: TryOnSession) {
    if (next === previous) return next;
    current.current = next;
    const kept = new Set(sessionFiles(next));
    void discard(sessionFiles(previous).filter((uri) => !kept.has(uri)));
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
      void discard(sessionFiles(current.current));
    };
  }, [discard]);

  const { store, ...library } = useFittingLibrary(
    current,
    active,
    apply,
    publish,
    itemId,
    intent,
    options?.ephemeral,
  );
  async function pickPerson(camera: boolean) {
    const uri = await pick(camera);
    if (uri) replacePerson(uri);
    return uri;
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

  async function request(
    operationId: string,
    garment: TryOnGarment,
    report: ReturnType<ReturnType<typeof useAttempt>['start']>,
    canRemember: boolean,
  ) {
    const garmentUris = photosOf(garment);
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
        report.stage,
      );
      const valid = () =>
        active.current &&
        controllers.current.get(operationId) === abort &&
        current.current.personUri === personUri;
      const local =
        canRemember && (await store(personUri, garment, result, valid));
      if (!valid()) {
        if (result.imageUri !== personUri) void discard([result.imageUri]);
        return;
      }
      report.settle();
      const after = apply({
        type: 'done',
        operationId,
        result: { ...result, local },
      });
      // Dropped because it was cancelled or its photo changed: its picture is not kept either.
      if (!sessionFiles(after).includes(result.imageUri))
        void discard([result.imageUri]);
    } catch (error) {
      if (!active.current || controllers.current.get(operationId) !== abort)
        return;
      report.settle(error instanceof TryOnError ? error.code : 'server');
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
  function send(canRemember = false) {
    const before = current.current;
    if (before.stage !== 'confirm' || !before.personUri) return;
    const operations = operationsFor(before, createOperationId);
    const pending = selectedGarments(before).filter(
      (item) => operations[item.key],
    );
    if (!pending.length) return;
    const report = attempt.start(pending);
    apply({ type: 'send', operations });
    for (const garment of pending) {
      const operationId = operations[garment.key];
      void request(operationId, garment, report, canRemember);
    }
  }

  /** Stops waiting. Each request keeps its key, so sending the same pair again can recover it. */
  function cancel() {
    attempt.cancel();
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
    ...library,
    problem,
    picking,
    pickPerson,
    replacePerson,

    pickGarment,
    send,
    cancel,
    dispatch: apply,
  };
}

export { generatorFor } from './tryOnGeneration';
