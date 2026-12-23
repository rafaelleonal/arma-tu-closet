import { useEffect, useRef, useState } from 'react';
import { readLabel } from '../../ai/labelReader';
import {
  parseGarmentLabel,
  printedSizes,
  type GarmentLabel,
} from '../../domain/garmentLabel';
import { usePurchasePhoto } from '../../hooks/usePurchasePhoto';
import {
  anotherModel,
  FitNoteError,
  type FitNote,
} from '../../storage/fitNotes';
import type { FitSetup } from './FitScope';
import { useFitCopy } from './useFitCopy';
import { inlineFit } from '../../i18n/inlineFit.en';
export const shortcuts = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
export function useInlineFit(
  setup: FitSetup,
  name: string,
  info: GarmentLabel,
  options: string[],
  onDone: (note: FitNote) => void,
  c: typeof inlineFit,
  onBusyChange?: (busy: boolean) => void,
  prior?: FitNote,
) {
  const shared = useFitCopy();
  const [label, setLabel] = useState(info);
  const [directSize, setDirectSize] = useState(!!(prior?.size || info.size));
  const readUri = useRef<string | undefined>(undefined);
  const [choices, setChoices] = useState(options);
  const [writing, setWriting] = useState(
    !!info.size &&
      !options.includes(info.size) &&
      !shortcuts.includes(info.size),
  );
  const [fit, setFit] = useState<FitNote['fit'] | undefined>(prior?.fit);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hint, setHint] = useState('');
  const [duplicate, setDuplicate] = useState<string>();
  const pending = useRef(false);
  const alive = useRef(true);
  const image = usePurchasePhoto(undefined, 'label', setup.picker);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (!image.uri) readUri.current = undefined;
    else if (readUri.current !== image.uri) {
      readUri.current = image.uri;
      void recognize();
    }
  });
  const sizeChoices = [
    ...new Set([
      ...(choices.length ? choices : shortcuts),
      ...(label.size && !writing ? [label.size] : []),
    ]),
  ];
  const model = label.model.trim() || name.trim();
  const storedModel =
    model.toLowerCase() === name.trim().toLowerCase() ||
    model.toLowerCase().startsWith(`${name.trim().toLowerCase()} · `)
      ? model
      : `${name.trim()} · ${model}`;
  function change(next: GarmentLabel) {
    if (next.size !== label.size) setFit(undefined);
    setLabel(next);
    setDuplicate(undefined);
    setError('');
  }
  function setActivity(busy: boolean) {
    pending.current = busy;
    onBusyChange?.(busy);
    if (alive.current) setBusy(busy);
    if (busy) setError('');
  }
  async function recognize() {
    if (pending.current || !image.uri) return;
    setActivity(true);
    try {
      const rows = await (setup.reader ?? readLabel)(image.uri);
      if (!alive.current) return;
      const next = parseGarmentLabel(rows);
      const sizes = printedSizes(rows);
      if (sizes.length) setChoices(sizes);
      change({
        brand: next.brand || label.brand,
        model: next.model || label.model,
        size: next.size || label.size,
        composition: next.composition || label.composition,
      });
      if (next.size) {
        setDirectSize(true);
        setWriting(false);
      }
      setHint(next.size ? '' : c.empty);
    } catch {
      if (alive.current) setError(c.readError);
    } finally {
      image.clear();
      setActivity(false);
    }
  }
  /** `another`: the person said that the piece already saved is a different one. */
  async function save(another = false) {
    if (pending.current || !fit || !label.size.trim()) return;
    setActivity(true);
    try {
      const note = noteFrom(label, storedModel, fit);
      const notes = await setup.store.load();
      const existing = prior ? undefined : sameNote(notes, note);
      if (!alive.current) return;
      if (existing && !another && duplicate !== existing.id) {
        setDuplicate(existing.id);
        return;
      }
      const result = another
        ? await persist(setup, { ...note, model: anotherModel(notes, note) })
        : await persist(setup, note, prior ?? existing);
      if (alive.current) onDone(result);
    } catch (e) {
      fail(e);
    } finally {
      setActivity(false);
    }
  }
  function fail(e: unknown) {
    if (alive.current) setError(shared.errors[noteErrorCode(e)]);
  }
  return {
    label,
    directSize,
    setDirectSize,
    writing,
    setWriting,
    fit,
    setFit,
    busy,
    error,
    setError,
    hint,
    duplicate,
    editing: !!prior,
    image,
    sizeChoices,
    change,
    recognize,
    save,
  };
}

const noteErrorCode = (error: unknown) =>
  error instanceof FitNoteError ? error.code : 'storage';

function noteFrom(
  label: GarmentLabel,
  model: string,
  fit: FitNote['fit'],
): Omit<FitNote, 'id'> {
  return {
    brand: label.brand.trim(),
    model,
    size: label.size.trim(),
    composition: label.composition.trim(),
    fit,
  };
}

function sameNote(notes: FitNote[], note: Omit<FitNote, 'id'>) {
  return notes.find((saved) =>
    (['brand', 'model', 'size'] as const).every(
      (key) => saved[key].toLowerCase() === note[key].toLowerCase(),
    ),
  );
}

async function persist(
  setup: FitSetup,
  note: Omit<FitNote, 'id'>,
  previous?: FitNote,
) {
  const saved = await setup.store.save(note, previous?.id);
  const result = previous
    ? saved.find((n) => n.id === previous.id)
    : saved[saved.length - 1];
  if (!result) throw new FitNoteError('storage');
  return result;
}
