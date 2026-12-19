import { useEffect, useRef, useState } from 'react';
import type { HairIdea } from '../storage/hairIdeas';
import { hairStorage } from '../storage/hairStorage';
import { discardSessionPhotos } from '../storage/sessionPhotos';
import { useTryOnPicker } from './useTryOnPicker';
export function useIdeas() {
  const [ideas, setIdeas] = useState<HairIdea[]>();
  const [error, setError] = useState<'failed' | 'unreadable'>();
  const [saving, setSaving] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let current = true;
    void hairStorage.load().then(
      (list) => {
        if (current) setIdeas(list);
      },
      () => {
        if (current) setError('unreadable');
      },
    );
    return () => {
      current = false;
    };
  }, [attempt]);
  async function change(id: HairIdea, save: boolean) {
    if (!ideas || saving) return false;
    setSaving(true);
    setError(undefined);
    try {
      setIdeas(await hairStorage.change(id, save));
      return true;
    } catch {
      setError('failed');
      return false;
    } finally {
      setSaving(false);
    }
  }
  return {
    ideas,
    saving,
    error,
    change,
    reload: () => {
      setError(undefined);
      retry((n) => n + 1);
    },
  };
}

export function useLocalPortrait() {
  const active = useRef(true);
  const { pick, picking, problem, clearProblem } = useTryOnPicker(active);
  const owned = useRef<string | undefined>(undefined);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      if (owned.current) void discardSessionPhotos([owned.current]);
    };
  }, []);
  function discard() {
    if (owned.current) void discardSessionPhotos([owned.current]);
    owned.current = undefined;
  }
  async function choose(camera: boolean) {
    const uri = await pick(camera, camera);
    if (!uri) return;
    if (!active.current) {
      void discardSessionPhotos([uri]);
      return;
    }
    if (owned.current && owned.current !== uri)
      void discardSessionPhotos([owned.current]);
    owned.current = uri;
    return uri;
  }
  return { choose, picking, problem, clearProblem, discard };
}
