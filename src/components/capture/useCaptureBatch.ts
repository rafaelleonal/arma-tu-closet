import { useEffect, useRef, useState } from 'react';
import { AccountError } from '../../account/api';
import { AiClientError } from '../../ai/client';
import { useGarmentAnalysis } from '../../hooks/useGarmentAnalysis';
import {
  isSubjectCutoutAvailable,
  removeBackground,
} from '../../../modules/subject-cutout';
import type { WardrobeItem } from '../../domain';
import { useI18n, type Copy } from '../../i18n';
import { StorageError } from '../../storage/local';
import { capturedItem, kindForCategory } from '../itemForm';
import {
  draftComplete,
  editDraft,
  suggestDraft,
  type CaptureDraft,
} from './batch';
import { persistShot, shotPreviewUri, type Shot } from './shot';

function analysisMessage(t: Copy, failure: unknown) {
  if (!(failure instanceof AiClientError)) return t.photo.analysisFailed;
  return failure.reason
    ? t.photo.rejections[failure.reason]
    : t.photo.aiErrors[failure.code];
}

export type SaveProgress = { prepared: number; saved: boolean } | null;

export function useCaptureBatch(
  shots: Shot[],
  onSave: (items: WardrobeItem[]) => Promise<void>,
  onProgress: (progress: SaveProgress) => void,
) {
  const { t, language } = useI18n();
  const analysis = useGarmentAnalysis();
  const [drafts, setDrafts] = useState<CaptureDraft[]>(() =>
    shots.map((shot, index) => ({
      id: `item-${Date.now()}-${index}`,
      shot,
      colors: [],
      name: '',
      touched: {},
      reviewed: false,
    })),
  );
  const [index, setIndex] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string>();
  const [error, setError] = useState('');
  const active = useRef(true);
  const savingRef = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const persisted = useRef(new Map<string, string>());
  const cutouts = useRef(new Map<string, string>());
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      controller.current?.abort();
    };
  }, []);
  const current = drafts[index];
  const change = (
    id: string,
    transform: (draft: CaptureDraft) => CaptureDraft,
  ) =>
    setDrafts((values) =>
      values.map((draft) => (draft.id === id ? transform(draft) : draft)),
    );

  function cancelAnalysis() {
    controller.current?.abort();
    controller.current = null;
    setAnalyzing(false);
    setAnalyzingId(undefined);
  }
  async function analyze() {
    if (controller.current || savingRef.current) return;
    const abort = new AbortController();
    controller.current = abort;
    setAnalyzing(true);
    // A fresh explicit action analyzes only the drafts still awaiting review.
    for (const draft of drafts.filter(
      (value) =>
        !value.reviewed &&
        (drafts.length === 1 || (!value.suggestion && !draftComplete(value))),
    )) {
      if (abort.signal.aborted) break;
      setAnalyzingId(draft.id);
      change(draft.id, (value) => ({ ...value, error: undefined }));
      try {
        const suggestion = await analysis.analyze(shotPreviewUri(draft.shot), {
          language,
          signal: abort.signal,
        });
        if (active.current && !abort.signal.aborted)
          change(draft.id, (value) => suggestDraft(value, suggestion));
      } catch (failure) {
        if (!active.current || abort.signal.aborted) break;
        // Closing Apple's sheet stops the analysis without an error.
        if (failure instanceof AccountError && failure.code === 'cancelled')
          break;
        const message = analysisMessage(t, failure);
        change(draft.id, (value) => ({ ...value, error: message }));
      }
    }
    if (active.current && controller.current === abort) cancelAnalysis();
  }
  /** On the phone, like Quitar fondo in the editor. A photo it cannot cut keeps its background. */
  async function cutOut(id: string, photoUri: string) {
    if (!isSubjectCutoutAvailable()) return undefined;
    const done = cutouts.current.get(id);
    if (done) return done;
    try {
      const { uri } = await removeBackground(photoUri);
      cutouts.current.set(id, uri);
      return uri;
    } catch {
      return undefined;
    }
  }
  /** Copied once into the app's photos, even if saving is retried. */
  async function keptPhoto(draft: CaptureDraft) {
    let photoUri = persisted.current.get(draft.id);
    if (!photoUri) {
      photoUri = await persistShot(draft.shot);
      persisted.current.set(draft.id, photoUri);
    }
    return photoUri;
  }
  function itemFrom(
    draft: CaptureDraft,
    photoUri: string,
    cutoutUri: string | undefined,
  ): WardrobeItem {
    const category = draft.category!;
    return {
      ...capturedItem(t, {
        id: draft.id,
        category,
        colors: draft.colors,
        photoUri,
      }),
      ...(cutoutUri ? { cutoutUri } : {}),
      ...(draft.name.trim() ? { name: draft.name.trim() } : {}),
      kind: kindForCategory(draft.suggestion?.kind, category),
    };
  }
  async function save() {
    if (savingRef.current || analyzing || !drafts.every(draftComplete)) return;
    // The album lists every proposal. Its single save action confirms the complete batch.
    savingRef.current = true;
    onProgress({ prepared: 0, saved: false });
    setError('');
    try {
      const items: WardrobeItem[] = [];
      for (const draft of drafts) {
        const photoUri = await keptPhoto(draft);
        const cutoutUri = await cutOut(draft.id, photoUri);
        if (!active.current) return;
        items.push(itemFrom(draft, photoUri, cutoutUri));
        if (drafts.length > 1)
          onProgress({ prepared: items.length, saved: false });
      }
      await onSave(items);
      if (active.current && items.length > 1)
        onProgress({ prepared: items.length, saved: true });
    } catch (failure) {
      if (active.current) {
        onProgress(null);
        setError(
          failure instanceof StorageError
            ? t.storage.saveFailedBecause(t.storage.errors[failure.code])
            : t.photo.saveFailed,
        );
      }
    } finally {
      savingRef.current = false;
    }
  }
  return {
    analysisAvailable: analysis.available,
    analysisCloud: analysis.cloud,
    drafts,
    current,
    index,
    setIndex,
    analyzing,
    analyzingId,
    error,
    analyze,
    cancelAnalysis,
    save,
    edit(patch: Parameters<typeof editDraft>[1]) {
      change(current.id, (value) => editDraft(value, patch));
    },
    review() {
      if (!draftComplete(current)) return;
      change(current.id, (value) => ({ ...value, reviewed: true }));
      const next = drafts.findIndex((draft, i) => i > index && !draft.reviewed);
      if (next >= 0) setIndex(next);
    },
    remove() {
      if (drafts.length < 2 || savingRef.current) return;
      setDrafts((values) => values.filter((draft) => draft.id !== current.id));
      setIndex(Math.max(0, index - 1));
    },
  };
}
