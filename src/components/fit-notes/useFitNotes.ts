import { useEffect, useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import type { WardrobeItem } from '../../domain';
import type { GarmentLabel } from '../../domain/garmentLabel';
import {
  anotherModel,
  FitNoteError,
  type FitNote,
  type FitNoteStore,
  type FitNoteErrorCode,
} from '../../storage/fitNotes';
const complete = (label: GarmentLabel) =>
  !!(label.model.trim() && label.size.trim());

type Stage =
  | 'loading'
  | 'failed'
  | 'list'
  | 'add'
  | 'inline'
  | 'closet'
  | 'edit'
  | 'review'
  | 'forget';
type Draft = {
  label: GarmentLabel;
  fit?: FitNote['fit'];
  id?: string;
  options?: string[];
};
const fresh = (): Draft => ({
  label: { brand: '', model: '', size: '', composition: '' },
});
const copyLabel = ({ brand, model, size, composition }: GarmentLabel) => ({
  brand: brand.trim(),
  model: model.trim(),
  size: size.trim(),
  composition: composition.trim(),
});

export function useFitNotes(store: FitNoteStore, close: () => void) {
  const [stage, setStage] = useState<Stage>('loading');
  const [notes, setNotes] = useState<FitNote[]>([]);
  const [draft, setDraft] = useState<Draft>(fresh);
  const [chosen, setChosen] = useState<WardrobeItem>();
  const [usedEditor, setUsedEditor] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState<FitNoteErrorCode>();
  const [receipt, setReceipt] = useState<'saved' | 'forgotten'>();
  const [beforeEdit, setBeforeEdit] = useState<Draft>();
  useEffect(() => {
    let live = true;
    store
      .load()
      .then((stored) => {
        if (!live) return;
        setNotes(stored);
        // An empty list has nothing to show: it starts at the question itself.
        setStage(stored.length ? 'list' : 'add');
      })
      .catch((e) => {
        if (!live) return;
        setError(e instanceof FitNoteError ? e.code : 'storage');
        setStage('failed');
      });
    return () => {
      live = false;
    };
  }, [store, revision]);
  function go(next: Stage) {
    Keyboard.dismiss();
    setError(undefined);
    setReceipt(undefined);
    if (next === 'list') {
      setChosen(undefined);
      setUsedEditor(false);
    }
    setStage(next);
  }
  function exit() {
    if (!lock.current) close();
  }
  function back() {
    if (lock.current) return;
    if (stage === 'forget') return go('review');
    if (stage === 'edit' && beforeEdit) {
      setDraft(beforeEdit);
      setBeforeEdit(undefined);
      return go('review');
    }
    if (['list', 'failed'].includes(stage)) return exit();
    if (stage === 'add' && !notes.length) return exit();
    if (stage === 'closet') return go('add');
    if (stage === 'review' && !draft.id && usedEditor) return go('edit');
    setDraft(fresh());
    go(!draft.id && (stage === 'edit' || stage === 'review') ? 'add' : 'list');
  }
  function read(label: GarmentLabel, options: string[] = []) {
    const ready = complete(label);
    setUsedEditor(!ready);
    setDraft({ label, options });
    go(ready ? 'review' : 'edit');
  }
  function editing() {
    setBeforeEdit(draft);
    go('edit');
  }
  function review() {
    setUsedEditor(true);
    setDraft({ ...draft, label: copyLabel(draft.label) });
    setBeforeEdit(undefined);
    go('review');
  }
  function open(note: FitNote) {
    setDraft({ label: copyLabel(note), fit: note.fit, id: note.id });
    go('review');
  }
  /** `another`: the piece already saved under this name is a different one. */
  async function write(remove: boolean, another = false) {
    if (
      lock.current ||
      !draft.fit ||
      !complete(draft.label) ||
      (remove && !draft.id)
    )
      return;
    setBusy(true);
    lock.current = true;
    setError(undefined);
    try {
      const note = { ...copyLabel(draft.label), fit: draft.fit };
      if (another) note.model = anotherModel(await store.load(), note);
      const next =
        remove && draft.id
          ? await store.remove(draft.id)
          : await store.save(note, draft.id);
      setNotes(next);
      setDraft(fresh());
      go(next.length ? 'list' : 'add');
      setReceipt(remove ? 'forgotten' : 'saved');
    } catch (e) {
      setError(e instanceof FitNoteError ? e.code : 'storage');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return {
    stage,
    compact: !beforeEdit && !draft.id,
    chosen,
    choose: (item: WardrobeItem) => {
      setChosen(item);
      go('inline');
    },
    cancelChosen: () => {
      setChosen(undefined);
      go('closet');
    },
    refresh: () => {
      setChosen(undefined);
      setReceipt('saved');
      setStage('loading');
      setRevision((v) => v + 1);
    },
    notes,
    addOther: () => {
      setDraft(fresh());
      setBeforeEdit(undefined);
      setUsedEditor(false);
      go('add');
    },
    draft,
    busy,
    error,
    receipt,
    exit,
    back,
    read,
    editing,
    open,
    review,
    write,
    go,
    retry: () => {
      go('loading');
      setRevision((v) => v + 1);
    },
    manual: () => {
      setDraft(fresh());
      go('edit');
    },
    change: (next: GarmentLabel) => setDraft({ ...draft, label: next }),
    select: (fit: FitNote['fit']) => {
      setDraft({ ...draft, fit });
      setError(undefined);
    },
  };
}
export type Flow = ReturnType<typeof useFitNotes>;
