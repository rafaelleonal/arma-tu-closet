import { composeOutfit, isItemEligible } from './recommendations';
import { CATEGORIES } from './types';
import type {
  Category,
  Outfit,
  RecommendationContext,
  WardrobeItem,
} from './types';

/** The stylist sees at most this many garments; more would cost tokens without better looks. */
export const STYLIST_MAX_GARMENTS = 80;
/** Fewer garments cannot form even one base (top + bottom; shoes are optional). */
export const STYLIST_MIN_GARMENTS = 2;
export const STYLIST_MAX_LOOKS = 3;
export const STYLIST_MAX_KEY_GARMENTS = 8;
export const STYLIST_MAX_MISSING = 3;

// Base pieces first so a trimmed closet keeps shoes and a full base.
const TRIM_ORDER: Category[] = [
  'shoes',
  'top',
  'bottom',
  'one-piece',
  'layer',
  'accessory',
];

export type StylistSelectionProblem =
  /** The fixed garment was deleted, is unavailable or has an excluded color. */
  | 'anchor-unavailable'
  /** Fewer than two garments are available without an excluded color. */
  | 'too-few-garments';

export type StylistSelection =
  | {
      status: 'ready';
      /** What the stylist receives, in this order: a garment's position is its index. */
      garments: WardrobeItem[];
      /** Index of the fixed garment inside `garments`. */
      anchor?: number;
    }
  | { status: 'unavailable'; problem: StylistSelectionProblem };

function byRelevance(context: RecommendationContext) {
  return (a: WardrobeItem, b: WardrobeItem) =>
    Number(b.occasions.includes(context.occasion)) -
      Number(a.occasions.includes(context.occasion)) ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

/**
 * Only current, available garments without an excluded color. Above the limit it takes
 * one garment per category in turn (base pieces first), so every category stays present.
 */
export function selectStylistGarments(
  wardrobe: WardrobeItem[],
  context: RecommendationContext,
  options: { anchorId?: string; max?: number } = {},
): StylistSelection {
  const unique = [...new Map(wardrobe.map((item) => [item.id, item])).values()];
  const eligible = unique.filter((item) => isItemEligible(item, context));
  const anchorItem =
    options.anchorId === undefined
      ? undefined
      : eligible.find((item) => item.id === options.anchorId);
  if (options.anchorId !== undefined && !anchorItem)
    return { status: 'unavailable', problem: 'anchor-unavailable' };
  if (eligible.length < STYLIST_MIN_GARMENTS)
    return { status: 'unavailable', problem: 'too-few-garments' };
  const requested = options.max ?? STYLIST_MAX_GARMENTS;
  const limit = Number.isFinite(requested)
    ? Math.max(
        STYLIST_MIN_GARMENTS,
        Math.min(STYLIST_MAX_GARMENTS, Math.floor(requested)),
      )
    : STYLIST_MAX_GARMENTS;
  const chosen = new Set<string>(anchorItem ? [anchorItem.id] : []);
  const queues = TRIM_ORDER.map((category) =>
    eligible
      .filter((item) => item.category === category && item !== anchorItem)
      .sort(byRelevance(context)),
  );
  while (chosen.size < limit && queues.some((queue) => queue.length)) {
    for (const queue of queues) {
      const next = queue.shift();
      if (next && chosen.size < limit) chosen.add(next.id);
    }
  }
  const garments = eligible.filter((item) => chosen.has(item.id));
  return anchorItem
    ? { status: 'ready', garments, anchor: garments.indexOf(anchorItem) }
    : { status: 'ready', garments };
}

/** What the stylist answers, already checked against the contract. Indices point into the sent garments. */
export interface StylistProposal {
  summary: string;
  keyGarments: number[];
  looks: { items: number[]; note: string }[];
  missing: { category: Category; description: string }[];
}

export interface StylistLook {
  /** Same id scheme as rule-generated outfits, so saving and wear tracking work unchanged. */
  outfit: Outfit;
  /** How to wear it, written by the model. */
  note: string;
}

export interface StylistMissingPiece {
  category: Category;
  /** Generic description of a piece the closet does not have. Never an inventory item. */
  description: string;
}

export interface StylistResult {
  summary: string;
  /** Garments of the person that already carry the look. */
  keyItems: WardrobeItem[];
  looks: StylistLook[];
  missing: StylistMissingPiece[];
}

/**
 * Turns indices into garments and keeps only what the local rules accept: indices in
 * range, eligible garments, a valid base, the fixed garment when there is one, and no
 * duplicate looks. It never invents a garment.
 */
export function resolveStylistProposal(
  proposal: StylistProposal,
  garments: WardrobeItem[],
  context: RecommendationContext,
  anchor?: number,
): StylistResult {
  const pick = (index: number) =>
    Number.isInteger(index) &&
    index >= 0 &&
    index < garments.length &&
    isItemEligible(garments[index], context)
      ? garments[index]
      : undefined;
  const keyItems = [
    ...new Set(
      proposal.keyGarments
        .map(pick)
        .filter((item): item is WardrobeItem => !!item),
    ),
  ].slice(0, STYLIST_MAX_KEY_GARMENTS);
  const looks: StylistLook[] = [];
  for (const look of proposal.looks) {
    if (looks.length >= STYLIST_MAX_LOOKS) break;
    if (anchor !== undefined && !look.items.includes(anchor)) continue;
    const items = look.items.map(pick);
    if (!items.every((item): item is WardrobeItem => !!item)) continue;
    const ordered = [...items].sort(
      (a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category),
    );
    const outfit = composeOutfit(ordered, context);
    if (!outfit || looks.some((previous) => previous.outfit.id === outfit.id))
      continue;
    looks.push({ outfit, note: look.note.trim() });
  }
  return {
    summary: proposal.summary.trim(),
    keyItems,
    looks,
    missing: proposal.missing
      .slice(0, STYLIST_MAX_MISSING)
      .map(({ category, description }) => ({
        category,
        description: description.trim(),
      })),
  };
}
