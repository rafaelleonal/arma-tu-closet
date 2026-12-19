import {
  suggestTryOn,
  type Context,
  type Outfit,
  type WardrobeItem,
} from '../../domain';
import {
  SLOTS,
  coversBottom,
  garmentsFor,
  initialDrafts,
  looksFrom,
  toggleInDraft,
  type LookDraft,
  type Slot,
} from './looks';
import {
  selectedGarments,
  type TryOnGarment,
  type TryOnSession,
} from './session';

export function draftOf(look: TryOnGarment) {
  return (look.parts ?? [look]).reduce<LookDraft>(toggleInDraft, {});
}

export function openDrafts(session: TryOnSession) {
  const looks = selectedGarments(session).filter((g) => g.parts);
  if (!looks.length)
    return initialDrafts(session.garments, session.selectedKeys);
  return looks.map(draftOf);
}

export function distinctLooks(drafts: LookDraft[], garments: TryOnGarment[]) {
  const looks = looksFrom(drafts, garments, () => '');
  return [
    ...new Map(
      looks.map((look) => [
        look.key,
        { ...look, name: look.parts?.map((p) => p.name).join(' · ') ?? '' },
      ]),
    ).values(),
  ];
}

// A single option toggles on/off. Multiple choices wrap; tapping the center can clear it.
export function neighbor(
  options: TryOnGarment[],
  key: string | undefined,
  step: number,
) {
  if (!options.length) return undefined;
  const i = options.findIndex((g) => g.key === key);
  if (i < 0) return step > 0 ? options[0] : options[options.length - 1];
  return options[(i + step + options.length) % options.length];
}

export function mix(
  draft: LookDraft,
  garments: TryOnGarment[],
  items: WardrobeItem[],
  context: Context,
  random = Math.random,
) {
  const allowed = new Set(
    suggestTryOn(items, context, [], items.length).map((i) => i.id),
  );
  const options = garments.filter((g) => g.itemId && allowed.has(g.itemId));
  let next: LookDraft = {};
  for (const slot of SLOTS) {
    if (slot === 'bottom' && coversBottom(next, options)) continue;
    const all = garmentsFor(options, slot);
    const choices =
      all.length > 1 ? all.filter((g) => g.key !== draft[slot]) : all;
    if (choices.length)
      next = toggleInDraft(
        next,
        choices[Math.floor(random() * choices.length)],
      );
  }
  return next.top && (next.bottom || coversBottom(next, options))
    ? next
    : undefined;
}

export function saveable(
  draft: LookDraft,
  garments: TryOnGarment[],
  items: WardrobeItem[],
): WardrobeItem[] | 'top' | 'bottom' | 'temporary' {
  const parts = distinctLooks([draft], garments)[0]?.parts ?? [];
  const selected: WardrobeItem[] = [];
  for (const part of parts) {
    const item = items.find(
      (i) =>
        i.id === part.itemId && i.available && i.category === part.category,
    );
    if (!item) return 'temporary';
    selected.push(item);
  }
  const has = (slot: Slot | 'one-piece') =>
    selected.some((i) => i.category === slot);
  if (!has('one-piece')) {
    if (!has('top')) return 'top';
    if (!has('bottom')) return 'bottom';
  }
  return selected;
}

export function samePieces(outfit: Outfit, items: WardrobeItem[]) {
  return (
    outfit.items.length === items.length &&
    items.every((item) => outfit.items.some((i) => i.id === item.id))
  );
}

// Operation insertion order stays stable when reopening an earlier result
// or receiving a reply after a later request. Selection follows the key.
export function mirrorResults(session: TryOnSession) {
  const byKey = new Map(session.garments.map((g) => [g.key, g]));
  return Object.entries(session.variants).flatMap(([key, variant]) => {
    const look = byKey.get(key);
    return look?.parts?.length && variant.status === 'ready' ? [look] : [];
  });
}

/** Index zero is always the base photo, even with only one generated outfit. */
export function mirrorStep(
  results: TryOnGarment[],
  key: string | undefined,
  step: number,
) {
  const count = results.length + 1;
  const index = results.findIndex((g) => g.key === key) + 1;
  const target = (index + step + count) % count;
  return target === 0 ? undefined : results[target - 1];
}

export function nextSuggestion(ideas: TryOnGarment[], session: TryOnSession) {
  return ideas.find((look) => !session.variants[look.key]);
}

/** Lead with the distinctive piece rather than truncating a whole packing list. */
export function mirrorTitle(look: TryOnGarment, results: TryOnGarment[]) {
  const pieces = look.parts ?? [look];
  const priority = [...pieces].reverse();
  const other = results.filter((g) => g.key !== look.key);
  const distinct = priority.find((p) =>
    other.every((o) => !o.parts?.some((q) => p.key === q.key)),
  );
  return (
    distinct?.name ??
    pieces.find((p) => p.category === 'layer')?.name ??
    pieces[0].name
  );
}
