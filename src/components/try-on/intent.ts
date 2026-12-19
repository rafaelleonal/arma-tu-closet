import { fingerprint, type Outfit, type WardrobeItem } from '../../domain';
import { distinctLooks } from './studio';
import { initialDrafts } from './looks';
import { reduceTryOn, type TryOnSession } from './session';

export type EntryFrame = {
  x: number;
  y: number;
  width: number;
  height: number;
};
export type TodayIntent = {
  items: WardrobeItem[];
  /** Where the picture was on Hoy, so it grows from there. */
  frame?: EntryFrame;
  /** Skips the editor: the outfit is whole and only the confirmation is missing. */
  send?: boolean;
};

export function outfitOf(items: WardrobeItem[]): Outfit {
  return { id: fingerprint(items), items, score: 0, warnings: [], reasons: [] };
}

// Never substitute the newest picture or call a subset the requested outfit.
export function focusToday(
  session: TryOnSession,
  items: WardrobeItem[],
  send = false,
) {
  const keys = session.garments
    .filter((g) => g.itemId && items.some((item) => item.id === g.itemId))
    .map((g) => g.key);
  const look = distinctLooks(
    initialDrafts(session.garments, keys),
    session.garments,
  )[0];
  const pick: TryOnSession = {
    ...session,
    stage: 'pick',
    selectedKeys: keys,
    view: 'original',
  };
  if (!look || look.parts?.length !== items.length) return pick;
  const chosen = reduceTryOn(pick, { type: 'looks', looks: [look] });
  return send || session.variants[look.key]?.status === 'ready'
    ? reduceTryOn(chosen, { type: 'continue' })
    : chosen;
}
