import { useContext, useRef, useState } from 'react';
import { Keyboard, type ScrollViewInstance } from 'react-native';
import { useCopy, colorName } from '../../i18n';
import { COLOR_OPTIONS, type Category, type WardrobeItem } from '../../domain';
import type { PurchaseCandidate } from '../../domain/purchase';
import type { ClosetSnapshot } from './PurchaseEntry';
import type { PurchaseDraft } from './purchaseDraft';
import { usePurchasePhoto } from '../../hooks/usePurchasePhoto';
import { FitScope } from '../fit-notes/FitScope';
import { useDraft } from './usePurchaseDraft';
import { usePurchaseVisual } from './usePurchaseVisual';
import { useShopCopy } from './useShopCopy';
import { ideaErrorCode } from './useIdeas';
import type { IdeaErrorCode } from '../../storage/purchaseIdeas';
type Entry = 'title' | 'sale';
export type Step =
  | Entry
  | 'missing'
  | 'replace'
  | 'edit'
  | 'result'
  | 'examples'
  | 'details'
  | 'pass';
function selection(
  category: Category | undefined,
  colors: string[],
): PurchaseCandidate | undefined {
  const [color, ...otherColors] = COLOR_OPTIONS.filter((id) =>
    colors.includes(id),
  );
  return category && color ? { category, color, otherColors } : undefined;
}
const example: PurchaseCandidate = {
  category: 'layer',
  color: 'azul',
  otherColors: ['cafe'],
};
export type Props = ClosetSnapshot & {
  onClose: () => void;
  entry?: Entry;
  sampleReview?: boolean;
  initialDraft?: PurchaseDraft;
  /** Rejects when the idea could not be saved. */
  onSaveDraft?: (draft: PurchaseDraft) => Promise<void>;
  /** Whether a saved idea outlives the app. */
  keepsIdeas?: boolean;
  onDiscardDraft?: (id: string) => void;
};

export function usePurchaseFlow({
  initialDraft,
  sampleReview,
  entry = 'title',
  onSaveDraft,
  onClose,
  onDiscardDraft,
}: Props) {
  const photo = usePurchasePhoto(
    initialDraft?.uri,
    'purchase',
    useContext(FitScope)?.picker,
  );
  const [step, setStep] = useState<Step>(initialDraft ? 'result' : entry);
  // The saved idea on screen. Another photo makes it a different piece.
  const [ideaId, setIdeaId] = useState(initialDraft?.id);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<IdeaErrorCode>();
  const draft = useDraft(initialDraft, sampleReview);
  const [fitting, setFitting] = useState<WardrobeItem[]>();
  const scroll = useRef<ScrollViewInstance>(null);
  const [changing, setChanging] = useState(false);
  const visual = usePurchaseVisual(photo.uri);
  const { category, colors, name } = useDetails(draft, visual);
  const candidate = draft.listing ? example : selection(category, colors);
  const stage = resolveStep(step, changing, !!photo.uri, !!candidate);
  function resetScroll() {
    Keyboard.dismiss();
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  function go(to: Step) {
    resetScroll();
    setStep(to);
  }
  function restart() {
    setIdeaId(undefined);
    photo.clear();
    visual.clear();
    draft.clear();
    go('title');
  }
  function back() {
    if (changing) setChanging(false);
    else if (stage === 'result' && draft.listing) go('examples');
    else if (stage === 'details' || stage === 'pass' || stage === 'edit')
      go('result');
    else restart();
  }
  async function pick(source: 'camera' | 'library') {
    const accepted = await photo.pick(source);
    if (accepted === undefined) return;
    if (accepted) {
      setIdeaId(undefined);
      // «Cambiar foto» is still about the same store page.
      const { link } = draft;
      draft.clear();
      if (changing) draft.setLink(link);
      go('title');
    }
    setChanging(false);
  }
  function finish() {
    if (saving) return;
    if (stage === 'pass' && ideaId) onDiscardDraft?.(ideaId);
    onClose();
  }
  async function save(owned: WardrobeItem[], fitId?: string) {
    if (!candidate || !onSaveDraft || saving) return;
    setSaving(true);
    setSaveError(undefined);
    const idea: PurchaseDraft = {
      id: ideaId,
      uri: photo.uri,
      art: visual.art,
      name,
      specific: draft.specific || (!draft.category && visual.reading.jacket),
      fitId,
      camera:
        photo.source === 'camera' || (!photo.source && initialDraft?.camera),
      link: draft.link,
      listing: draft.listing,
      candidate,
      ownedIds: owned.map((i) => i.id),
      sample: draft.sample,
      side: draft.side,
    };
    try {
      await onSaveDraft(idea);
      onClose();
    } catch (error) {
      setSaveError(ideaErrorCode(error));
    } finally {
      setSaving(false);
    }
  }

  return {
    stage,
    visual,
    category,
    colors,
    name,
    photo: { ...photo, pick },
    changePhoto: () => {
      resetScroll();
      setChanging(true);
    },
    candidate,
    scroll,
    draft,
    fitting:
      fitting && visual.art && candidate
        ? { uri: visual.art, candidate, owned: fitting }
        : undefined,
    finish,
    setFitting,
    save: onSaveDraft ? save : undefined,
    saving,
    saveError,
    restored: !!ideaId,
    go,
    resetScroll,
    back,
    restart,
  };
}

function resolveStep(
  step: Step,
  changing: boolean,
  photo: boolean,
  complete: boolean,
): Step {
  if (changing) return 'replace';
  if ((step === 'title' && photo) || step === 'missing') {
    return complete ? 'result' : 'missing';
  }
  return step;
}

function visibleName(
  reading: ReturnType<typeof usePurchaseVisual>['reading'],
  category: Category | undefined,
  colors: string[],
) {
  if (
    category !== reading.category ||
    reading.colors.some((color) => !colors.includes(color))
  )
    return;
  return reading.name;
}

function useDetails(
  draft: ReturnType<typeof useDraft>,
  visual: ReturnType<typeof usePurchaseVisual>,
) {
  const t = useCopy(),
    c = useShopCopy();
  const category = draft.category ?? visual.reading.category;
  const colors = draft.colors.length ? draft.colors : visual.reading.colors;
  const name =
    (draft.specific || (!draft.category && visual.reading.jacket)) && category
      ? c.pieces[category]
      : (visibleName(visual.reading, category, colors) ??
        (category && colors.length
          ? c.titleCase(t.categories[category], colorName(t, colors[0]))
          : undefined));

  return { category, colors, name: draft.savedName ?? name };
}
