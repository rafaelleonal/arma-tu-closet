import { useEffect, useRef, useState } from 'react';
import {
  IdeaError,
  type Idea,
  type IdeaDraft,
  type IdeaStore,
} from '../../storage/purchaseIdeas';
import { discardSessionPhotos } from '../../storage/sessionPhotos';

/** The saved ideas and the one on screen, with the temporary copy of its photo. */
export function useIdeas(store: IdeaStore) {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  );
  const [attempt, setAttempt] = useState(0);
  const borrowed = useRef<string | undefined>(undefined);
  const release = () => {
    const uri = borrowed.current;
    borrowed.current = undefined;
    if (uri) void discardSessionPhotos([uri]);
  };
  useEffect(() => release, []);
  useEffect(() => {
    let live = true;
    store.load().then(
      (saved) => {
        if (!live) return;
        setIdeas(saved);
        setStatus('ready');
      },
      () => {
        if (live) setStatus('failed');
      },
    );
    return () => {
      live = false;
    };
  }, [store, attempt]);
  return {
    ideas,
    status,
    retry: () => {
      setStatus('loading');
      setAttempt((value) => value + 1);
    },
    /** Rejects with an `IdeaError`, so the sheet stays open and says it was not saved. */
    async save(draft: IdeaDraft, id?: string) {
      setIdeas(await store.save(draft, id));
      setStatus('ready');
    },
    async remove(id: string) {
      setIdeas(await store.remove(id));
    },
    /** Without its photo the idea still opens, with the reference drawing. */
    async open(idea: Idea) {
      release();
      const uri = await store.borrowPhoto(idea).catch(() => undefined);
      borrowed.current = uri;
      return { ...idea, uri, art: undefined };
    },
    release,
  };
}

export const ideaErrorCode = (error: unknown) =>
  error instanceof IdeaError ? error.code : 'storage';
