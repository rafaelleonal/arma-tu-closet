export type FitNote = {
  id: string;
  brand: string;
  model: string;
  size: string;
  composition: string;
  fit: 'tight' | 'right' | 'loose';
};

export type FitNoteStore = {
  load: () => Promise<FitNote[]>;
  save: (note: Omit<FitNote, 'id'>, id?: string) => Promise<FitNote[]>;
  remove: (id: string) => Promise<FitNote[]>;
  /** Deletes every size, also when the saved data can no longer be read. */
  clear: () => Promise<void>;
};

type Storage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

export const FIT_NOTES_KEY = '@tenue/fit-notes/v1';
export const FIT_NOTE_LIMITS = {
  brand: 80,
  model: 120,
  size: 40,
  composition: 200,
  id: 100,
  notes: 100,
} as const;

export type FitNoteErrorCode =
  | 'invalid-note'
  | 'invalid-data'
  | 'duplicate'
  | 'not-found'
  | 'limit'
  | 'storage';

export class FitNoteError extends Error {
  constructor(public readonly code: FitNoteErrorCode) {
    super(code);
    this.name = 'FitNoteError';
  }
}

const queues = new WeakMap<Storage, Promise<unknown>>();
const fields = ['brand', 'model', 'size', 'composition', 'fit'];
let sequence = 0;

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown, max: number, optional = false): string {
  if (
    typeof value !== 'string' ||
    /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u.test(value)
  )
    throw new FitNoteError('invalid-note');
  const trimmed = value.trim();
  if ((!optional && !trimmed) || trimmed.length > max)
    throw new FitNoteError('invalid-note');
  return trimmed;
}

function validate(value: unknown, saved = false): Omit<FitNote, 'id'> {
  const keys = saved ? [...fields, 'id'] : fields;
  if (
    !record(value) ||
    Object.keys(value).length !== keys.length ||
    keys.some((key) => !Object.hasOwn(value, key))
  )
    throw new FitNoteError('invalid-note');
  if (!['tight', 'right', 'loose'].includes(value.fit as string))
    throw new FitNoteError('invalid-note');
  return {
    brand: text(value.brand, FIT_NOTE_LIMITS.brand, true),
    model: text(value.model, FIT_NOTE_LIMITS.model),
    size: text(value.size, FIT_NOTE_LIMITS.size),
    composition: text(value.composition, FIT_NOTE_LIMITS.composition, true),
    fit: value.fit as FitNote['fit'],
  };
}

function identity(note: Omit<FitNote, 'id'>): string {
  return JSON.stringify(
    [note.brand, note.model, note.size].map((part) => part.toLowerCase()),
  );
}

/**
 * A store piece often has only a generic name, so two different ones can share name and size.
 * When the person says it is another piece, it gets a number: «Playera · 2».
 */
export function anotherModel(
  notes: FitNote[],
  note: Omit<FitNote, 'id'>,
): string {
  const taken = new Set(notes.map(identity));
  for (let number = 2; ; number += 1) {
    const suffix = ` · ${number}`;
    const model =
      note.model.slice(0, FIT_NOTE_LIMITS.model - suffix.length).trim() +
      suffix;
    if (!taken.has(identity({ ...note, model }))) return model;
  }
}

function decode(raw: string | null): FitNote[] {
  if (raw === null) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (
      !record(data) ||
      Object.keys(data).length !== 2 ||
      data.version !== 1 ||
      !Array.isArray(data.notes) ||
      data.notes.length > FIT_NOTE_LIMITS.notes
    )
      throw new FitNoteError('invalid-data');
    const ids = new Set<string>();
    const identities = new Set<string>();
    return data.notes.map((value: unknown) => {
      const note = validate(value, true);
      const id = text(
        (value as Record<string, unknown>).id,
        FIT_NOTE_LIMITS.id,
      );
      const key = identity(note);
      if (ids.has(id) || identities.has(key))
        throw new FitNoteError('invalid-data');
      ids.add(id);
      identities.add(key);
      return { id, ...note };
    });
  } catch {
    throw new FitNoteError('invalid-data');
  }
}

/** Supply confirmed fields only. No photo, OCR text or closet document is stored. */
export function createFitNoteStore(storage: Storage): FitNoteStore {
  function enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const next = (queues.get(storage) ?? Promise.resolve()).then(operation);
    queues.set(
      storage,
      next.catch(() => undefined),
    );
    return next;
  }

  async function read(): Promise<FitNote[]> {
    let raw: string | null;
    try {
      raw = await storage.getItem(FIT_NOTES_KEY);
    } catch {
      throw new FitNoteError('storage');
    }
    return decode(raw);
  }

  async function write(notes: FitNote[]): Promise<FitNote[]> {
    try {
      await storage.setItem(
        FIT_NOTES_KEY,
        JSON.stringify({ version: 1, notes }),
      );
    } catch {
      throw new FitNoteError('storage');
    }
    return notes;
  }

  return {
    load: () => enqueue(read),
    save: (input, id) =>
      enqueue(async () => {
        const note = validate(input);
        const notes = await read();
        if (id !== undefined && !notes.some((saved) => saved.id === id))
          throw new FitNoteError('not-found');
        if (
          notes.some(
            (saved) => saved.id !== id && identity(saved) === identity(note),
          )
        )
          throw new FitNoteError('duplicate');
        if (id !== undefined)
          return write(
            notes.map((saved) => (saved.id === id ? { id, ...note } : saved)),
          );
        if (notes.length >= FIT_NOTE_LIMITS.notes)
          throw new FitNoteError('limit');
        let newId: string;
        do {
          newId = `fit-${Date.now().toString(36)}-${(++sequence).toString(36)}`;
        } while (notes.some((saved) => saved.id === newId));
        return write([...notes, { id: newId, ...note }]);
      }),
    remove: (id) =>
      enqueue(async () => {
        const notes = await read();
        if (!notes.some((note) => note.id === id))
          throw new FitNoteError('not-found');
        return write(notes.filter((note) => note.id !== id));
      }),
    clear: () =>
      enqueue(async () => {
        try {
          await storage.removeItem(FIT_NOTES_KEY);
        } catch {
          throw new FitNoteError('storage');
        }
      }),
  };
}
