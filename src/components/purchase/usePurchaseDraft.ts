import { useState } from 'react';
import type { Category } from '../../domain';
import type { Price } from '../../domain/purchasePrice';
import type { PurchaseDraft } from './purchaseDraft';
function draftColors(first?: PurchaseDraft['candidate']) {
  return first ? [first.color, ...(first.otherColors ?? [])] : [];
}

export function useDraft(
  initial: PurchaseDraft | undefined,
  sampleReview = false,
  isListing: boolean,
) {
  const first = initial?.candidate;
  const [category, setCategory] = useState<Category | undefined>(
    first?.category,
  );
  const [savedName, setSavedName] = useState(initial?.name);
  const [specific, setSpecific] = useState(!!initial?.specific);
  const [colors, setColors] = useState<string[]>(() => draftColors(first));
  const [listing, setListing] = useState(isListing);
  const [link, setLink] = useState(initial?.link);
  /** Undefined keeps what the photo says; null is the person leaving it out. */
  const [price, setPrice] = useState<Price | null | undefined>(
    initial ? (initial.price ?? null) : undefined,
  );
  const [ids, setIds] = useState(initial?.ownedIds ?? []);
  const [sample, setSample] = useState(initial?.sample ?? sampleReview);
  const [side, setSide] = useState<PurchaseDraft['side']>(
    initial?.side ?? 'external',
  );
  function resetOutfit() {
    setIds([]);
    setSide('external');
  }
  function clear() {
    setSavedName(undefined);
    setCategory(undefined);
    setSpecific(false);
    setColors([]);
    setListing(false);
    resetOutfit();
    setSample(sampleReview);
    setLink(undefined);
    setPrice(undefined);
  }
  return {
    category,
    specific,
    savedName,
    setCategory: (category: Category, exact = false) => {
      setSavedName(undefined);
      setSpecific(exact);
      setCategory(category);
    },
    colors,
    setColors: (values: string[]) => {
      setSavedName(undefined);
      setColors(values);
    },
    listing,
    setListing,
    link,
    setLink,
    price,
    setPrice,
    ids,
    setIds,
    sample,
    setSample,
    side,
    setSide,
    resetOutfit,
    clear,
  };
}
