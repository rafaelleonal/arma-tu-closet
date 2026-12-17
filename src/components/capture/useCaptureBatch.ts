import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
  AiClientError,
  analyzeGarmentPhoto,
  resolveAiApiUrl,
} from '../../ai/client';
import type { WardrobeItem } from '../../domain';
import { useI18n, type Copy } from '../../i18n';
import { StorageError } from '../../storage/local';
import { localPhotoDataUrl } from '../item-editor/localPhoto';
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

export function useCaptureBatch(
  shots: Shot[],
  onSave: (items: WardrobeItem[]) => Promise<void>,
) {
  const { t, language } = useI18n();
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
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const active = useRef(true);
  const savingRef = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const persisted = useRef(new Map<string, string>());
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
    for (const draft of drafts.filter((value) => !value.reviewed)) {
      if (abort.signal.aborted) break;
      setAnalyzingId(draft.id);
      change(draft.id, (value) => ({ ...value, error: undefined }));
      try {
        const data = await localPhotoDataUrl(shotPreviewUri(draft.shot));
        if (abort.signal.aborted) break;
        const suggestion = await analyzeGarmentPhoto(data, {
          apiUrl: resolveAiApiUrl(
            Platform.OS,
            process.env.EXPO_PUBLIC_AI_API_URL,
            Platform.OS === 'web' ? window.location.hostname : undefined,
          ),
          language,
          signal: abort.signal,
        });
        if (active.current && !abort.signal.aborted)
          change(draft.id, (value) => suggestDraft(value, suggestion));
      } catch (failure) {
        if (!active.current || abort.signal.aborted) break;
        const message = analysisMessage(t, failure);
        change(draft.id, (value) => ({ ...value, error: message }));
      }
    }
    if (active.current && controller.current === abort) cancelAnalysis();
  }
  async function save() {
    if (savingRef.current || analyzing || !drafts.every(draftComplete)) return;
    if (drafts.length > 1 && drafts.some((draft) => !draft.reviewed)) return;
    savingRef.current = true;
    setSaving(true);
    setError('');
    try {
      const items: WardrobeItem[] = [];
      for (const draft of drafts) {
        let photoUri = persisted.current.get(draft.id);
        if (!photoUri) {
          photoUri = await persistShot(draft.shot);
          persisted.current.set(draft.id, photoUri);
        }
        if (!active.current) return;
        const category = draft.category!;
        items.push({
          ...capturedItem(t, {
            id: draft.id,
            category,
            colors: draft.colors,
            photoUri,
          }),
          ...(draft.name.trim() ? { name: draft.name.trim() } : {}),
          kind: kindForCategory(draft.suggestion?.kind, category),
        });
      }
      await onSave(items);
    } catch (failure) {
      if (active.current)
        setError(
          failure instanceof StorageError
            ? t.storage.saveFailedBecause(t.storage.errors[failure.code])
            : t.photo.saveFailed,
        );
    } finally {
      savingRef.current = false;
      if (active.current) setSaving(false);
    }
  }
  return {
    drafts,
    current,
    index,
    setIndex,
    analyzing,
    analyzingId,
    saving,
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
