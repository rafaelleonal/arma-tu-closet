import { hairIds, type HairId } from '../domain/hair';
export const cuts = ['layers', 'bob', 'pixie'] as const;
export type Cut = (typeof cuts)[number];
export type HairIdea = Cut | HairId;
export function isDrawing(id: HairIdea): id is Cut {
  return (cuts as readonly string[]).includes(id);
}
const validIds = new Set<unknown>([...cuts, ...hairIds]);
const key = '@tenue/hair-ideas/v1';

type Store = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

// Only identifiers of bundled references. Never serialize a session or a photo.
export function hairLibrary(storage: Store) {
  let pending: Promise<unknown> = Promise.resolve();
  async function read(): Promise<HairIdea[]> {
    const raw = await storage.getItem(key);
    if (raw === null) return [];
    const list: unknown = JSON.parse(raw);
    if (
      !Array.isArray(list) ||
      !list.every((id) => validIds.has(id)) ||
      new Set(list).size !== list.length
    )
      throw new Error('Invalid hair ideas');
    return list;
  }
  return {
    load: () => pending.then(read),
    change(id: HairIdea, save: boolean) {
      const write = pending.then(async () => {
        const current = await read();
        if (!validIds.has(id)) throw new Error('Invalid cut');
        const rest = current.filter((item) => item !== id);
        const next = save ? [id, ...rest] : rest;
        await storage.setItem(key, JSON.stringify(next));
        return next;
      });
      pending = write.catch(() => {});
      return write;
    },
  };
}
