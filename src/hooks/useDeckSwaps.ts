import { useState } from 'react';
import { fingerprint, type Outfit, type WardrobeItem } from '../domain';

/**
 * Where a swap made on Hoy lands: in place of the idea it came from. Returns the swaps with this
 * one added, or `null` when it cannot take that place: the idea is gone, or another page already
 * shows the same outfit and two equal pages would say nothing.
 */
export function placeSwap(
  ideas: Outfit[],
  byIdea: Record<string, Outfit>,
  ideaId: string,
  outfit: Outfit,
): Record<string, Outfit> | null {
  if (!ideas.some((idea) => idea.id === ideaId)) return null;
  const repeated = ideas.some(
    (idea) => idea.id !== ideaId && (byIdea[idea.id] ?? idea).id === outfit.id,
  );
  return repeated ? null : { ...byIdea, [ideaId]: outfit };
}

/**
 * Garment swaps made on Hoy. Each one takes the place of the idea it came from, so the deck keeps
 * its pages and the person stays where they were. A swap is only kept for the closet it was made
 * with: wearing, editing or removing a garment starts again from the day's ideas.
 */
export function useDeckSwaps(ideas: Outfit[], closet: WardrobeItem[]) {
  const [made, setMade] = useState<{
    closet: WardrobeItem[];
    byIdea: Record<string, Outfit>;
  }>({ closet, byIdea: {} });
  const byIdea = made.closet === closet ? made.byIdea : {};
  return {
    /** By the id of the idea, the outfit now shown in its place. */
    byIdea,
    /** False when the swap could not stay on its page. */
    keep(ideaId: string, outfit: Outfit) {
      const next = placeSwap(ideas, byIdea, ideaId, outfit);
      if (next) setMade({ closet, byIdea: next });
      return !!next;
    },
  };
}

/**
 * Whether the swapped outfit has to be fixed as the first page. An outfit chosen earlier stays
 * fixed after undoing it; without this, its page would keep the old garments and the swap would
 * show up as one more idea.
 */
export function swapTakesPin(
  kept: boolean,
  from: Outfit,
  pinned?: Outfit,
): boolean {
  return !kept || pinned?.id === fingerprint(from.items);
}

export type DeckSwaps = ReturnType<typeof useDeckSwaps>;
