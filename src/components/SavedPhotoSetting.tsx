import React, { useEffect, useState } from 'react';
import { useCopy } from '../i18n';
import { forgetTryOnPhoto, hasSavedTryOnPhoto } from '../storage/tryOnPhoto';
import {
  hasFittings,
  clearFittings,
  memoryEnabled,
  pauseMemory,
  supportsFittingMemory,
} from '../storage/tryOnLibrary';
import { DeleteRow } from './settings/DeleteRow';
import { Row, ToggleRow } from './settings/rows';

export function FittingMemory() {
  const t = useCopy().tryOn;
  const [remember, setRemember] = useState<boolean>();
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!supportsFittingMemory) return;
    let live = true;
    void memoryEnabled().then(
      (value) => {
        if (live) setRemember(value);
      },
      () => {
        if (live) setProblem(t.memoryReadFailed);
      },
    );
    return () => {
      live = false;
    };
  }, [t.memoryReadFailed]);
  async function change(value: boolean) {
    setBusy(true);
    setProblem('');
    try {
      await pauseMemory(!value);
      setRemember(value);
    } catch {
      setProblem(t.memoryWriteFailed);
    } finally {
      setBusy(false);
    }
  }
  if (remember === undefined) return problem ? <Row title={problem} /> : null;
  return (
    <ToggleRow
      title={t.memory}
      note={problem || (remember ? t.memoryInfo : t.memoryPaused)}
      value={remember}
      disabled={busy}
      onChange={(value) => void change(value)}
    />
  );
}

export function FittingDeletion() {
  const t = useCopy();
  const [photo, setPhoto] = useState(false);
  const [library, setLibrary] = useState(false);
  useEffect(() => {
    let live = true;
    void Promise.all([hasSavedTryOnPhoto(), hasFittings()]).then(
      ([saved, trials]) => {
        if (live) {
          setPhoto(saved);
          setLibrary(trials);
        }
      },
    );
    return () => {
      live = false;
    };
  }, []);
  return (
    <>
      {library && (
        <DeleteRow
          title={t.tryOn.forget}
          warning={t.settings.forgetFittingsWarning}
          done={t.tryOn.erased}
          onDelete={clearFittings}
        />
      )}
      {photo && (
        <DeleteRow
          title={t.settings.forgetTryOnPhoto}
          warning={t.settings.forgetTryOnPhotoWarning}
          done={t.settings.tryOnPhotoDeleted}
          onDelete={async () => {
            await clearFittings();
            setLibrary(false);
            await forgetTryOnPhoto();
          }}
        />
      )}
    </>
  );
}
