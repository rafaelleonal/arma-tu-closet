import { useState, useEffect, useEffectEvent, type RefObject } from 'react';
import { focusToday, type TodayIntent } from '../components/try-on/intent';
import { useRef } from 'react';
import type { TryOnResult } from '../ai/tryOn';
import {
  sessionFiles,
  type TryOnGarment,
  type TryOnAction,
  type TryOnSession,
} from '../components/try-on/session';
import { discardSessionPhotos } from '../storage/sessionPhotos';
import { saveTryOnPhoto, sessionCopyOfSavedPhoto } from '../storage/tryOnPhoto';
import { restoreResults } from '../components/try-on/recall';
import {
  hasFittings,
  memoryEnabled,
  recallFittings,
  releaseFittings,
  rememberFitting,
} from '../storage/tryOnLibrary';

export function useFittingLibrary(
  current: RefObject<TryOnSession>,
  active: RefObject<boolean>,
  apply: (a: TryOnAction) => TryOnSession,
  publish: (a: TryOnSession, b: TryOnSession) => TryOnSession,
  itemId?: string,
  intent?: TodayIntent,
  ephemeral = false,
) {
  const requested = useRef(intent);
  function focusRequested() {
    const base = current.current;
    if (!requested.current || !base.personUri || !active.current) return false;
    const { items, send } = requested.current;
    const next = focusToday(base, items, send);
    requested.current = undefined;
    publish(base, next);
    return true;
  }
  const [opening, setOpening] = useState(true);
  const [remember, setRemember] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  async function restore(base: TryOnSession, cancelled: () => boolean) {
    const results = await recallFittings(base.personUri!, base.garments).catch(
      () => [],
    );
    if (cancelled() || !active.current || current.current !== base) {
      void releaseFittings(results);
      return;
    }
    const next = restoreResults(base, results, itemId);
    publish(base, next);
    const kept = new Set(sessionFiles(next));
    void releaseFittings(results.filter((r) => !kept.has(r.imageUri)));
  }
  const open = useEffectEvent(async (cancelled: () => boolean) => {
    // Reading an existing result is independent of saving future ones.
    const [on, hasResults] = await Promise.all([
      memoryEnabled().catch(() => false),
      hasFittings(),
    ]);
    if (cancelled()) return;
    setRemember(on);
    if (current.current.personUri) return;
    const uri = await sessionCopyOfSavedPhoto();
    if (!uri) return;
    if (cancelled()) return discardSessionPhotos([uri]);
    const base = apply({ type: 'person', uri });
    if (!ephemeral && hasResults) await restore(base, cancelled);
    if (!cancelled() && focusRequested()) return;
    if (
      !cancelled() &&
      current.current.stage === 'pick' &&
      !Object.keys(current.current.variants).length
    )
      apply({ type: 'retake' });
  });
  useEffect(() => {
    let ignore = false;
    void Promise.resolve()
      .then(() => open(() => ignore))
      .catch(() => {})
      .finally(() => {
        if (!ignore) setOpening(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function keepPhoto() {
    const base = apply({ type: 'keep-photo' });
    const { personUri, originalUri } = base;
    if (!personUri || personUri !== originalUri) return;
    setOpening(true);
    try {
      if (ephemeral) return;
      await saveTryOnPhoto(personUri);
      if (!Object.keys(base.variants).length) await restore(base, () => false);
    } catch {
      setSaveFailed(true);
    } finally {
      focusRequested();
      if (active.current) setOpening(false);
    }
  }
  async function resetBase() {
    apply({ type: 'another' });
    const base = apply({ type: 'reset-base' });
    setOpening(true);
    if (!ephemeral) await restore(base, () => false);
    if (active.current) setOpening(false);
  }

  async function store(
    personUri: string,
    garment: TryOnGarment,
    result: TryOnResult,
    valid: () => boolean,
  ) {
    let local = false;
    if (
      !ephemeral &&
      valid() &&
      remember &&
      !saveFailed &&
      !result.simulated &&
      personUri === current.current.originalUri &&
      garment.parts?.every((p) => p.itemId)
    ) {
      local = await rememberFitting(
        personUri,
        garment.parts,
        result.imageUri,
        valid,
      ).catch(() => false);
      if (!local && valid()) setSaveFailed(true);
    }

    return local;
  }
  return {
    opening,
    saveFailed,
    resetBase,
    keepPhoto,
    store,
  };
}
