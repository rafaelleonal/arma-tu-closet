import type { Category, Outfit } from '../../domain';
import { MAX_SELECTED, lookFrom, type TryOnGarment } from './session';

/** The parts of a look, in the order the editor reads them. At most four garments. */
export const SLOTS = ['top', 'bottom', 'shoes', 'layer'] as const;
export type Slot = (typeof SLOTS)[number];

/** Garment keys of one look, by part. */
export type LookDraft = Partial<Record<Slot, string>>;

/** Which part a garment fills. A one-piece goes in the top's place and covers the bottom. */
export function slotOf(category: Category | undefined): Slot | undefined {
  if (category === 'top' || category === 'one-piece') return 'top';
  if (category === 'bottom' || category === 'shoes' || category === 'layer')
    return category;
  return undefined;
}

export function garmentsFor(
  garments: TryOnGarment[],
  slot: Slot,
): TryOnGarment[] {
  return garments.filter(
    (garment) => !garment.parts && slotOf(garment.category) === slot,
  );
}

/** Whether the top part is a one-piece, so the bottom is already covered. */
export function coversBottom(
  draft: LookDraft,
  garments: TryOnGarment[],
): boolean {
  const top = garments.find((garment) => garment.key === draft.top);
  return top?.category === 'one-piece';
}

/** Puts a garment in its part, or takes it out if it was already there. */
export function toggleInDraft(
  draft: LookDraft,
  garment: TryOnGarment,
): LookDraft {
  const slot = slotOf(garment.category);
  if (!slot) return draft;
  if (draft[slot] === garment.key) {
    const next = { ...draft };
    delete next[slot];
    return next;
  }
  const next: LookDraft = { ...draft, [slot]: garment.key };
  if (garment.category === 'one-piece') delete next.bottom;
  return next;
}

/** The drafts that hold something, as looks the session can send. Three at most. */
export function looksFrom(
  drafts: LookDraft[],
  garments: TryOnGarment[],
  name: (index: number) => string,
): TryOnGarment[] {
  return drafts
    .map((draft) =>
      SLOTS.flatMap((slot) => {
        if (slot === 'bottom' && coversBottom(draft, garments)) return [];
        const garment = garments.find((item) => item.key === draft[slot]);
        return garment ? [garment] : [];
      }),
    )
    .filter((parts) => parts.length)
    .slice(0, MAX_SELECTED)
    .map((parts, index) => lookFrom(parts, name(index + 1)));
}

/** The first look starts with what the session opened on, each garment in its part. */
export function initialDrafts(
  garments: TryOnGarment[],
  selectedKeys: string[],
): LookDraft[] {
  let draft: LookDraft = {};
  for (const key of selectedKeys) {
    const garment = garments.find((item) => item.key === key);
    const slot = garment && slotOf(garment.category);
    if (garment && slot && !draft[slot]) draft = toggleInDraft(draft, garment);
  }
  return [draft];
}

/**
 * Looks from today's ideas, for «Tenue te arma un outfit». Only garments with their own photo can
 * be dressed, so an idea counts if its base is still whole with them: a top and a bottom, or a
 * one-piece. Shoes and a layer go along when they have a photo.
 */
export function looksFromOutfits(
  outfits: Outfit[],
  garments: TryOnGarment[],
  name: (index: number) => string,
): TryOnGarment[] {
  const drafts = outfits.flatMap((outfit) => {
    let draft: LookDraft = {};
    for (const item of outfit.items) {
      const garment = garments.find((value) => value.itemId === item.id);
      if (garment) draft = toggleInDraft(draft, garment);
    }
    const whole = draft.top && (draft.bottom || coversBottom(draft, garments));
    return whole ? [draft] : [];
  });
  // Two ideas that differ only in a garment without a photo would be the same picture.
  const seen = new Set<string>();
  const unique = drafts.filter((draft) => {
    const key = SLOTS.map((slot) => draft[slot] ?? '').join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return looksFrom(unique, garments, name);
}
