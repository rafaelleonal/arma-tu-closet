import {
  CATEGORIES,
  COLOR_OPTIONS,
  type Category,
  type ColorId,
} from '../domain/types';
import type { PurchaseCandidate } from '../domain/purchase';
import { CURRENCIES, PRICE_LIMIT, type Price } from '../domain/purchasePrice';

/** The person wearing the piece, and which of their garments went with it. */
export type IdeaView = { uri: string; ownedIds: string[] };

/** What the person saved from ¿Lo compro?: a piece that is not theirs, and how they saw it. */
export type IdeaDraft = {
  uri?: string;
  /** The isolated piece, to recognize the idea at a glance. */
  art?: string;
  camera?: boolean;
  fitId?: string;
  name?: string;
  specific?: boolean;
  link?: string;
  /** What the store asked for it when it was saved. */
  price?: Price;
  candidate: PurchaseCandidate;
  listing: boolean;
  ownedIds: string[];
  sample: boolean;
  side: 'external' | 'closet';
  /** Pictures made in the Mirror for this piece. They show the person, so they leave with it. */
  views?: IdeaView[];
};
export type Idea = IdeaDraft & { id: string; savedAt: string };

export type IdeaStore = {
  /** False when ideas last only while the app is open. */
  persistent: boolean;
  /** Newest first. */
  load: () => Promise<Idea[]>;
  save: (draft: IdeaDraft, id?: string) => Promise<Idea[]>;
  remove: (id: string) => Promise<Idea[]>;
  /** Deletes every idea and photo, also when the saved data can no longer be read. */
  clear: () => Promise<void>;
  /** A temporary copy of the photo to work with; the saved one is never handed over. */
  borrowPhoto: (idea: Idea) => Promise<string | undefined>;
};

export type IdeaStorage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};
/** Photos live in one private folder. Only their names are stored: iOS moves the folder. */
export type IdeaFiles = {
  keep: (uri: string, name: string) => Promise<void>;
  uri: (name: string) => string;
  borrow: (name: string) => Promise<string | undefined>;
  remove: (names: string[]) => Promise<void>;
  /** Deletes what a save left behind if the app was closed halfway. */
  keepOnly: (names: string[]) => Promise<void>;
  clear: () => Promise<void>;
};

export const IDEAS_KEY = '@tenue/purchase-ideas/v1';
export const IDEAS_LIMIT = 30;
export const VIEWS_LIMIT = 9;
export type IdeaErrorCode = 'invalid-data' | 'limit' | 'storage';
export class IdeaError extends Error {
  constructor(public readonly code: IdeaErrorCode) {
    super(code);
    this.name = 'IdeaError';
  }
}

type StoredView = { file: string; ownedIds: string[] };
type Stored = Omit<IdeaDraft, 'uri' | 'art' | 'views'> & {
  id: string;
  savedAt: string;
  photo?: string;
  cutout?: string;
  views?: StoredView[];
};
const idPattern = /^idea-[a-z0-9]+-[a-z0-9]+$/;
const filePattern = /^idea-[a-z0-9]+-[a-z0-9]+\.(?:jpg|png)$/;
let sequence = 0;
const newId = () =>
  `idea-${Date.now().toString(36)}-${(++sequence).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function check(condition: unknown): asserts condition {
  if (!condition) throw new IdeaError('invalid-data');
}
function optional(value: unknown, max: number, pattern?: RegExp) {
  if (value === undefined) return undefined;
  check(typeof value === 'string' && value.length > 0 && value.length <= max);
  check(!pattern || pattern.test(value));
  return value;
}
function candidateOf(value: unknown): PurchaseCandidate {
  check(typeof value === 'object' && value !== null);
  const { category, color, otherColors } = value as Record<string, unknown>;
  const known = (id: unknown): id is ColorId =>
    (COLOR_OPTIONS as readonly unknown[]).includes(id);
  check((CATEGORIES as readonly unknown[]).includes(category) && known(color));
  check(
    otherColors === undefined ||
      (Array.isArray(otherColors) && otherColors.every(known)),
  );
  return {
    category: category as Category,
    color,
    ...(otherColors ? { otherColors: otherColors as ColorId[] } : {}),
  };
}

function idsOf(value: unknown): string[] {
  check(
    Array.isArray(value) &&
      value.length <= 10 &&
      value.every((id) => typeof id === 'string' && id.length <= 200),
  );
  return value as string[];
}
/** Absent in ideas saved before the Mirror's pictures were kept. */
function viewsOf(value: unknown): StoredView[] | undefined {
  if (value === undefined) return undefined;
  check(Array.isArray(value) && value.length <= VIEWS_LIMIT);
  return value.map((entry: unknown) => {
    check(typeof entry === 'object' && entry !== null);
    const { file, ownedIds } = entry as Record<string, unknown>;
    const name = optional(file, 80, filePattern);
    check(name);
    return { file: name, ownedIds: idsOf(ownedIds) };
  });
}

/** Absent when the photo did not show it, and in older ideas. */
function priceOf(value: unknown): Price | undefined {
  if (value === undefined) return undefined;
  check(typeof value === 'object' && value !== null);
  const { amount, currency } = value as Record<string, unknown>;
  check(typeof amount === 'number' && amount > 0 && amount <= PRICE_LIMIT);
  const known = CURRENCIES.find((id) => id === currency);
  check(currency === undefined || known);
  return { amount, ...(known ? { currency: known } : {}) };
}

function validate(value: unknown): Stored {
  check(typeof value === 'object' && value !== null && !Array.isArray(value));
  const v = value as Record<string, unknown>;
  check(typeof v.savedAt === 'string' && !Number.isNaN(Date.parse(v.savedAt)));
  const ownedIds = idsOf(v.ownedIds);
  const views = viewsOf(v.views);
  const price = priceOf(v.price);
  check(typeof v.listing === 'boolean' && typeof v.sample === 'boolean');
  check(v.side === 'external' || v.side === 'closet');
  const id = optional(v.id, 60, idPattern);
  check(id);
  return {
    id,
    savedAt: v.savedAt,
    photo: optional(v.photo, 80, filePattern),
    cutout: optional(v.cutout, 80, filePattern),
    camera: v.camera === true,
    fitId: optional(v.fitId, 100),
    name: optional(v.name, 200),
    specific: v.specific === true,
    link: optional(v.link, 4096, /^https:\/\//),
    candidate: candidateOf(v.candidate),
    listing: v.listing,
    ownedIds,
    sample: v.sample,
    side: v.side,
    ...(views ? { views } : {}),
    ...(price ? { price } : {}),
  };
}

function decode(raw: string | null): Stored[] {
  if (raw === null) return [];
  try {
    const data = JSON.parse(raw) as { version?: unknown; ideas?: unknown };
    check(data?.version === 1 && Array.isArray(data.ideas));
    const ideas = data.ideas.map(validate);
    check(new Set(ideas.map((idea) => idea.id)).size === ideas.length);
    return ideas;
  } catch {
    // Unknown or damaged data is reported, never replaced with an empty list.
    throw new IdeaError('invalid-data');
  }
}
const filesOf = (ideas: Stored[]) =>
  ideas.flatMap(({ photo, cutout, views = [] }) =>
    [photo ?? [], cutout ?? [], views.map(({ file }) => file)].flat(),
  );

/** Ideas live apart from the closet document: a piece that is not owned never joins it. */
export function createIdeaStore(
  storage: IdeaStorage,
  files: IdeaFiles,
): IdeaStore {
  let queue: Promise<unknown> = Promise.resolve();
  function enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const next = queue.then(operation).catch((error) => {
      throw error instanceof IdeaError ? error : new IdeaError('storage');
    });
    queue = next.catch(() => undefined);
    return next;
  }
  const read = async () => decode(await storage.getItem(IDEAS_KEY));
  const write = (ideas: Stored[]) =>
    storage.setItem(IDEAS_KEY, JSON.stringify({ version: 1, ideas }));
  const show = (ideas: Stored[]): Idea[] =>
    ideas.map(({ photo, cutout, views, ...idea }) => ({
      ...idea,
      ...(views
        ? {
            views: views.map(({ file, ownedIds }) => ({
              uri: files.uri(file),
              ownedIds,
            })),
          }
        : {}),
      ...(photo ? { uri: files.uri(photo) } : {}),
      ...(cutout ? { art: files.uri(cutout) } : {}),
    }));
  // The document is already right by then; a leftover file is swept on the next load.
  const drop = (names: string[]) => files.remove(names).catch(() => {});

  return {
    persistent: true,
    load: () =>
      enqueue(async () => {
        const ideas = await read();
        await files.keepOnly(filesOf(ideas)).catch(() => {});
        return show(ideas);
      }),
    save: ({ uri, art, views = [], ...draft }, id) =>
      enqueue(async () => {
        const ideas = await read();
        const previous = ideas.find((idea) => idea.id === id);
        if (!previous && ideas.length >= IDEAS_LIMIT)
          throw new IdeaError('limit');
        const photo = uri ? `${newId()}.jpg` : undefined;
        const cutout = art ? `${newId()}.png` : undefined;
        const pictures = views.slice(0, VIEWS_LIMIT).map((view) => ({
          from: view.uri,
          file: `${newId()}.jpg`,
          ownedIds: view.ownedIds,
        }));
        const added = [
          photo ?? [],
          cutout ?? [],
          pictures.map(({ file }) => file),
        ].flat();
        try {
          const next = validate(
            JSON.parse(
              JSON.stringify({
                ...draft,
                id: previous?.id ?? newId(),
                savedAt: previous?.savedAt ?? new Date().toISOString(),
                photo,
                cutout,
                views: pictures.length
                  ? pictures.map(({ file, ownedIds }) => ({ file, ownedIds }))
                  : undefined,
              }),
            ),
          );
          if (uri && photo) await files.keep(uri, photo);
          if (art && cutout) await files.keep(art, cutout);
          for (const { from, file } of pictures) await files.keep(from, file);
          const all = previous
            ? ideas.map((idea) => (idea === previous ? next : idea))
            : [next, ...ideas];
          await write(all);
          if (previous) await drop(filesOf([previous]));
          return show(all);
        } catch (error) {
          await drop(added);
          throw error;
        }
      }),
    remove: (id) =>
      enqueue(async () => {
        const ideas = await read();
        const rest = ideas.filter((idea) => idea.id !== id);
        await write(rest);
        await drop(filesOf(ideas.filter((i) => i.id === id)));
        return show(rest);
      }),
    clear: () =>
      enqueue(async () => {
        await files.clear();
        await storage.removeItem(IDEAS_KEY);
      }),
    borrowPhoto: (idea) =>
      enqueue(async () => {
        const saved = (await read()).find(({ id }) => id === idea.id);
        return saved?.photo ? files.borrow(saved.photo) : undefined;
      }),
  };
}

/** For web and reviews: the same behavior, gone when the page closes. */
export function createMemoryIdeaStore(): IdeaStore {
  let ideas: Idea[] = [];
  return {
    persistent: false,
    load: async () => ideas,
    async save(draft, id) {
      const previous = ideas.find((idea) => idea.id === id);
      const next = {
        ...draft,
        id: previous?.id ?? newId(),
        savedAt: previous?.savedAt ?? new Date().toISOString(),
      };
      ideas = previous
        ? ideas.map((idea) => (idea === previous ? next : idea))
        : [next, ...ideas];
      return ideas;
    },
    async remove(id) {
      ideas = ideas.filter((idea) => idea.id !== id);
      return ideas;
    },
    async clear() {
      ideas = [];
    },
    borrowPhoto: async (idea) => idea.uri,
  };
}
