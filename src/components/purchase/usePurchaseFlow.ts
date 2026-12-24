import { useContext, useRef, useState } from 'react';
import { Keyboard, type ScrollViewInstance } from 'react-native';
import { useCopy, colorName } from '../../i18n';
import { COLOR_OPTIONS, type Category } from '../../domain';
import type { PurchaseCandidate } from '../../domain/purchase';
import type { ClosetSnapshot, PurchaseDraft } from './purchaseDraft';
import { usePurchasePhoto } from '../../hooks/usePurchasePhoto';
import { FitScope } from '../fit-notes/FitScope';
import { useDraft } from './usePurchaseDraft';
import { usePurchaseVisual } from './usePurchaseVisual';
import { useShopCopy } from './useShopCopy';
import { ideaErrorCode } from './useIdeas';
import {
  VIEWS_LIMIT,
  type IdeaErrorCode,
  type IdeaView,
} from '../../storage/purchaseIdeas';
type Entry = 'title' | 'sale';
export type Step =
  Entry | 'missing' | 'replace' | 'edit' | 'result' | 'examples' | 'details';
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
  /** The screen it opens on when it comes from the tab; going back from it closes. */
  start?: Step;
  /** The photo taken or chosen in the tab, which owns the file. */
  capture?: { uri: string; camera: boolean };
  /** Starts on the sample store page, which only development shows. */
  listing?: boolean;
  sampleReview?: boolean;
  initialDraft?: PurchaseDraft;
  /** Rejects when the idea could not be saved. */
  onSaveDraft?: (draft: PurchaseDraft) => Promise<void>;
  /** Whether a saved idea outlives the app. */
  keepsIdeas?: boolean;
};

export function usePurchaseFlow({
  initialDraft,
  sampleReview,
  entry = 'title',
  start,
  capture,
  listing,
  onSaveDraft,
  onClose,
}: Props) {
  const own = usePurchasePhoto(
    initialDraft?.uri ?? capture?.uri,
    'purchase',
    useContext(FitScope)?.picker,
  );
  // A photo taken in the tab may show the label of the piece, same as one taken in here.
  const photo = {
    ...own,
    source: own.source ?? captureSource(capture, own.uri),
  };
  const [step, setStep] = useState<Step>(
    start ?? (initialDraft ? 'result' : entry),
  );
  // The saved idea on screen. Another photo makes it a different piece.
  const [ideaId, setIdeaId] = useState(initialDraft?.id);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<IdeaErrorCode>();
  const draft = useDraft(
    initialDraft,
    sampleReview,
    !!(initialDraft ?? { listing }).listing,
  );
  const scroll = useRef<ScrollViewInstance>(null);
  const [changing, setChanging] = useState(false);
  const { visual, category, colors, name, price } = useDetails(
    draft,
    usePurchaseVisual(photo.uri),
  );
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
  const root = isRoot(stage, start, entry, draft.listing);
  function restart() {
    if (start) return finish();
    setIdeaId(undefined);
    photo.clear();
    visual.clear();
    draft.clear();
    go('title');
  }
  function back() {
    if (changing) setChanging(false);
    else if (stage === 'result' && draft.listing) go('examples');
    else if (stage === 'details' || stage === 'edit') go('result');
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
    onClose();
  }
  async function save(
    ownedIds: string[],
    fitId?: string,
    views: IdeaView[] = [],
  ) {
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
      camera: photo.source ? photo.source === 'camera' : initialDraft?.camera,
      link: draft.link,
      price: draft.listing ? undefined : price,
      listing: draft.listing,
      candidate,
      ownedIds,
      views: keptViews(views, ideaId ? initialDraft?.views : undefined),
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
    price,
    photo: { ...photo, pick },
    changePhoto: () => {
      resetScroll();
      setChanging(true);
    },
    candidate,
    scroll,
    draft,
    finish,
    root,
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

function captureSource(capture: Props['capture'], shown?: string) {
  if (!capture || capture.uri !== shown) return undefined;
  return capture.camera ? 'camera' : 'library';
}

/** A new picture with the same clothes takes the place of the one before. */
function keptViews(made: IdeaView[], before: IdeaView[] = []) {
  const clothes = ({ ownedIds }: IdeaView) => [...ownedIds].sort().join();
  const known = new Set(made.map(clothes));
  return [...made, ...before.filter((view) => !known.has(clothes(view)))].slice(
    0,
    VIEWS_LIMIT,
  );
}

/** From the tab there is no first screen in here to go back to. */
function isRoot(
  stage: Step,
  start: Step | undefined,
  entry: Entry,
  listing: boolean,
) {
  if (!start) return stage === entry;
  return stage === start || (start !== 'edit' && !isAside(stage, listing));
}

/** Screens opened from the first one, which do have somewhere to go back to. */
function isAside(stage: Step, listing: boolean) {
  return (
    stage === 'replace' ||
    stage === 'edit' ||
    stage === 'details' ||
    (listing && stage === 'result')
  );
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

/** What the person said, or what the photo shows of the piece in that category. */
function pieceOf(
  draft: ReturnType<typeof useDraft>,
  read: ReturnType<typeof usePurchaseVisual>,
) {
  const category = draft.category ?? read.reading.category;
  // On a person, the piece is the part of the photo for its category.
  const worn = category && read.worn?.[category];
  const colors = [
    draft.colors,
    read.reading.colors,
    worn?.color ? [worn.color] : [],
  ].find((found) => found.length);
  return {
    visual: { ...read, art: read.art ?? worn?.uri },
    category,
    colors: colors ?? [],
    // Null is the person leaving it out, which the photo does not bring back.
    price:
      draft.price === undefined
        ? read.reading.price
        : (draft.price ?? undefined),
  };
}

function useDetails(
  draft: ReturnType<typeof useDraft>,
  read: ReturnType<typeof usePurchaseVisual>,
) {
  const t = useCopy(),
    c = useShopCopy();
  const piece = pieceOf(draft, read);
  const { category, colors, visual } = piece;
  const name =
    (draft.specific || (!draft.category && visual.reading.jacket)) && category
      ? c.pieces[category]
      : (visibleName(visual.reading, category, colors) ??
        (category && colors.length
          ? c.titleCase(t.categories[category], colorName(t, colors[0]))
          : undefined));

  return { ...piece, name: draft.savedName ?? name };
}
