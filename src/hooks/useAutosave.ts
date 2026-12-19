import { useEffect, useRef, useState } from 'react';
import { StorageError, writeLocalData, type LocalData } from '../storage/local';
import { useFeedback } from '../components/Feedback';
import { useCopy } from '../i18n';
import type { SetLocalData } from './useLocalData';
import { capture } from '../analytics';
import { recordChanges } from '../analytics/saves';

export type Autosave = ReturnType<typeof useAutosave>;

/**
 * Writes every change after the first load. Success notices wait for the write that carries
 * them, so a failed write is never shown as saved.
 */
export function useAutosave(
  data: LocalData | null,
  hydrated: boolean,
  setData: SetLocalData,
) {
  const { success } = useFeedback();
  const t = useCopy();
  const [saveError, setSaveError] = useState('');
  const [notice, setNotice] = useState('');
  const noticeOnSave = useRef('');
  const writeRevision = useRef(0);
  const persisted = useRef<LocalData | null>(null);
  const waiters = useRef<
    { resolve: () => void; reject: (error: unknown) => void }[]
  >([]);
  useEffect(() => {
    if (!hydrated || !data) return;
    persisted.current ??= data;
    const revision = ++writeRevision.current;
    const message = noticeOnSave.current;
    const awaiting = waiters.current.splice(0);
    void writeLocalData(data)
      .then(() => {
        if (persisted.current) recordChanges(persisted.current, data, capture);
        persisted.current = data;
        awaiting.forEach(({ resolve }) => resolve());
        if (revision !== writeRevision.current) return;
        setSaveError('');
        if (message && noticeOnSave.current === message) {
          noticeOnSave.current = '';
          setNotice(message);
          success();
        }
      })
      .catch((error: unknown) => {
        awaiting.forEach(({ reject }) => reject(error));
        if (revision === writeRevision.current)
          setSaveError(
            error instanceof StorageError
              ? t.storage.saveFailedBecause(t.storage.errors[error.code])
              : t.storage.saveFailed,
          );
      });
  }, [data, hydrated, success, t]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [notice]);
  return {
    saveError,
    notice,
    setNotice,
    /** Register immediately before updating data; resolves only when that document is written. */
    waitForSave() {
      return new Promise<void>((resolve, reject) =>
        waiters.current.push({ resolve, reject }),
      );
    },
    /** Shows `message` once the change made in the same event is written. */
    noticeAfterSave(message: string) {
      noticeOnSave.current = message;
    },
    retrySave() {
      setData((current) => (current ? { ...current } : current));
    },
  };
}
