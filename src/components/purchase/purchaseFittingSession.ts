import type { WardrobeItem } from '../../domain';
import type { PurchaseCandidate } from '../../domain/purchase';
import {
  garmentFromItem,
  lookFrom,
  ORIGINAL,
  type TryOnGarment,
  type TryOnSession,
} from '../try-on/session';

/** A picture to make: the piece with some of the person's clothes, or with what they wear in the photo. */
export type Worn = { owned: WardrobeItem[]; look: TryOnGarment };

/** The external photo is borrowed from the parent session, never a closet item. */
export function wornWith(
  uri: string,
  candidate: PurchaseCandidate,
  owned: WardrobeItem[],
  name: string,
): Worn {
  const external = {
    key: `purchase:${uri}`,
    name,
    photoUri: uri,
    category: candidate.category,
    colors: [candidate.color, ...(candidate.otherColors ?? [])],
  };
  return {
    owned,
    look: lookFrom([external, ...owned.map(garmentFromItem)], name),
  };
}

/** Two outfits from the closet and one with nothing else changed; the rest wait for «Con otra ropa». */
export function wornRounds(outfits: Worn[], alone: Worn): Worn[][] {
  const rounds = [[...outfits.slice(0, 2), alone]];
  for (let from = 2; from < outfits.length; from += 3)
    rounds.push(outfits.slice(from, from + 3));
  return rounds;
}

export function purchaseFittingSession(
  first: Worn[],
  person?: string,
): TryOnSession {
  const garments = first.map(({ look }) => look);
  return {
    stage: 'photo',
    personUri: person,
    originalUri: person,
    garments,
    selectedKeys: garments.map(({ key }) => key),
    variants: {},
    view: ORIGINAL,
  };
}
