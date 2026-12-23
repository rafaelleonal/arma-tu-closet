import type { Category } from './types';

// Exact VNClassifyImageRequest revision 1 identifiers, checked against the local
// SDK taxonomy. General labels and ambiguous items (suit, gown, polo) abstain.
const LABELS: Readonly<Record<string, Category>> = {
  hoodie: 'top',
  jeans: 'bottom',
  wedding_dress: 'one-piece',
  jacket: 'layer',
  cloak: 'layer',
  poncho: 'layer',
  shoes: 'shoes',
  boot: 'shoes',
  sneaker: 'shoes',
  sandal: 'shoes',
  high_heel: 'shoes',
  loafer: 'shoes',
  moccasin: 'shoes',
  scarf: 'accessory',
  hat: 'accessory',
  baseball_hat: 'accessory',
  cowboy_hat: 'accessory',
  sunhat: 'accessory',
  beanie: 'accessory',
  fedora: 'accessory',
  purse: 'accessory',
  necktie: 'accessory',
  bowtie: 'accessory',
};

// Strong incompatible predictions invalidate a superficially similar garment.
const conflicts = new Set([
  'lifejacket',
  'horseshoe',
  'dressage',
  'gown',
  'suit',
]);

/** Optional visible-product proposal, never a profile or a confirmed attribute. */
export function visualCategory(evidence: unknown): Category | undefined {
  if (!Array.isArray(evidence) || evidence.length > 2000) return undefined;
  let incompatible = 0;
  const scores = new Map<Category, number>();
  for (const observation of evidence) {
    if (!observation || typeof observation !== 'object') return undefined;
    const { identifier, confidence } = observation;
    if (
      typeof identifier !== 'string' ||
      typeof confidence !== 'number' ||
      !Number.isFinite(confidence) ||
      confidence < 0 ||
      confidence > 1
    )
      return undefined;
    if (conflicts.has(identifier))
      incompatible = Math.max(incompatible, confidence);
    const category = Object.hasOwn(LABELS, identifier)
      ? LABELS[identifier]
      : undefined;
    if (category)
      scores.set(category, Math.max(scores.get(category) ?? 0, confidence));
  }
  const ranked = [...scores].sort((a, b) => b[1] - a[1]);
  const first = ranked[0];
  if (
    !first ||
    first[1] < 0.85 ||
    first[1] - Math.max(incompatible, ranked[1]?.[1] ?? 0) < 0.25
  )
    return undefined;
  return first[0];
}

/** A specific name is offered only with the same accepted category evidence. */
export function visualJacketKind(evidence: unknown): 'jacket' | undefined {
  if (visualCategory(evidence) !== 'layer' || !Array.isArray(evidence))
    return undefined;
  return evidence.some(
    (item) => item.identifier === 'jacket' && item.confidence >= 0.85,
  )
    ? 'jacket'
    : undefined;
}
