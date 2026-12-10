import React, { useRef, useState } from 'react';
import { View, type ScrollViewInstance } from 'react-native';
import type { Category, WardrobeItem } from '../domain';
import { useFeedback } from './Feedback';
import { Sheet } from './Sheet';
import { useUI } from './ui';
import {
  defaultWarmth,
  itemFormErrors,
  itemFormFingerprint,
  kindForCategory,
  suggestedItemName,
} from './itemForm';
import { DetailsSection, type Details } from './item-editor/DetailsSection';
import { CategoryChoices, ColorChoices } from './item-editor/Choices';
import {
  AvailabilityField,
  WearMoreField,
  NameField,
} from './item-editor/FormFields';
import { DeleteLink } from './item-editor/DeleteGarment';
import { EditorFooter, type EditorPrompt } from './item-editor/EditorFooter';
import { GarmentPreview } from './item-editor/GarmentPreview';
import { GarmentShortcuts } from './item-editor/GarmentShortcuts';
import { PhotoSection } from './item-editor/PhotoSection';
import { useGarmentPhoto } from './item-editor/useGarmentPhoto';
import { useCopy, type Copy } from '../i18n';

/** Required fields say what they need only after a save was attempted. */
function shownErrors(
  t: Copy,
  errors: ReturnType<typeof itemFormErrors>,
  submitted: boolean,
) {
  return {
    colors: submitted && errors.colors ? t.itemForm.colorsRequired : undefined,
    occasions:
      submitted && errors.occasions ? t.itemForm.occasionsRequired : undefined,
  };
}

/** A new item starts without a color so a default is never saved by accident. */
function initialForm(item?: WardrobeItem) {
  if (!item)
    return {
      id: `item-${Date.now()}`,
      name: '',
      category: 'top' as Category,
      colors: [] as string[],
      details: {
        occasions: ['casual'],
        warmth: defaultWarmth('top'),
        rainReady: false,
        styleIds: [],
      } as Details,
      available: true,
      isDemo: false,
    };
  const {
    occasions,
    warmth,
    rainReady,
    styleIds = [],
    kind,
    pattern,
    fit,
  } = item;
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    colors: item.colors,
    details: {
      occasions,
      warmth,
      rainReady,
      styleIds,
      kind,
      pattern,
      fit,
    } as Details,
    available: item.available,
    isDemo: !!item.isDemo,
  };
}

export function ItemEditor({
  item,
  onSave,
  onClose,
  onCombine,
  onTryOn,
  onDelete,
  savedCount = 0,
}: {
  item?: WardrobeItem;
  onSave: (item: WardrobeItem) => void;
  onClose: () => void;
  onCombine?: (item: WardrobeItem) => void;
  /** Present when this build has the fitting room; offered for a layer with its own photo. */
  onTryOn?: (item: WardrobeItem) => void;
  /** Removes the garment for good, with the saved outfits that hold it. */
  onDelete?: (item: WardrobeItem) => void;
  savedCount?: number;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const { reduceMotion } = useFeedback();
  const scroll = useRef<ScrollViewInstance>(null);
  const fieldY = useRef({ colors: 0, details: 0 });
  const [initial] = useState(() => initialForm(item));
  const [submitted, setSubmitted] = useState(false);
  const [prompt, setPrompt] = useState<EditorPrompt>(null);
  const [name, setName] = useState(initial.name);
  const [category, setCategory] = useState(initial.category);
  const [colors, setColors] = useState<string[]>(initial.colors);
  const [details, setDetails] = useState(initial.details);
  const warmthChosen = useRef(!!item);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [available, setAvailable] = useState(initial.available);
  const [wearMore, setWearMore] = useState(item?.wearMore === true);
  const photo = useGarmentPhoto(item);
  const draft: WardrobeItem = {
    ...item,
    ...details,
    id: initial.id,
    name: name.trim() || suggestedItemName(t, category, colors),
    category,
    colors,
    available,
    wearMore: wearMore || undefined,
    photoUri: photo.photoUri,
    cutoutUri: photo.photoUri ? photo.cutoutUri : undefined,
    isDemo: initial.isDemo,
  };
  const [initialFingerprint] = useState(() => itemFormFingerprint(draft));
  const hasChanges = itemFormFingerprint(draft) !== initialFingerprint;
  const errors = itemFormErrors(draft);
  const scrollTo = (y: number) =>
    scroll.current?.scrollTo({ y, animated: !reduceMotion });

  function discardAndClose() {
    photo.cancelAll();
    onClose();
  }
  function closeEditor() {
    if (!hasChanges) {
      discardAndClose();
      return;
    }
    setPrompt('discard');
  }
  function removeItem() {
    photo.cancelAll();
    if (item) onDelete?.(item);
  }
  function chooseCategory(value: Category) {
    setCategory(value);
    setDetails((current) => ({
      ...current,
      kind: kindForCategory(current.kind, value),
      warmth: warmthChosen.current ? current.warmth : defaultWarmth(value),
    }));
  }
  function save() {
    setSubmitted(true);
    if (errors.colors) return scrollTo(fieldY.current.colors);
    if (errors.occasions) {
      setDetailsOpen(true);
      return scrollTo(fieldY.current.details);
    }
    photo.cancelAnalysis();
    onSave(draft);
  }
  return (
    <Sheet
      title={item ? t.itemEditor.editTitle : t.closet.add}
      onClose={closeEditor}
      scrollRef={scroll}
      footer={
        <EditorFooter
          prompt={prompt}
          itemName={draft.name}
          savedCount={savedCount}
          saveLabel={item ? t.itemEditor.saveChanges : t.closet.add}
          busy={photo.busy}
          onSave={save}
          onKeep={() => setPrompt(null)}
          onDiscard={discardAndClose}
          onDelete={removeItem}
        />
      }
    >
      <GarmentPreview draft={draft} />
      {item && !hasChanges ? (
        <GarmentShortcuts
          item={item}
          onCombine={onCombine}
          onTryOn={onTryOn}
          onLeave={photo.cancelAll}
          onClose={onClose}
        />
      ) : null}
      <PhotoSection
        photo={photo}
        onApply={(confirmed) => {
          setName(confirmed.name);
          chooseCategory(confirmed.category);
          setColors([...confirmed.colors]);
          // Only what the analysis proposed and the person kept replaces the form.
          const { kind, pattern, fit } = confirmed;
          setDetails((current) => ({
            ...current,
            ...(kind ? { kind } : {}),
            ...(pattern ? { pattern } : {}),
            ...(fit ? { fit } : {}),
          }));
        }}
      />
      <CategoryChoices value={category} onChange={chooseCategory} />
      <View
        onLayout={(event) => {
          fieldY.current.colors = event.nativeEvent.layout.y;
        }}
      >
        <ColorChoices
          value={colors}
          onChange={setColors}
          error={shownErrors(t, errors, submitted).colors}
        />
      </View>
      {item ? (
        <>
          <AvailabilityField value={available} onChange={setAvailable} />
          <WearMoreField value={wearMore} onChange={setWearMore} />
        </>
      ) : null}
      <View
        onLayout={(event) => {
          fieldY.current.details = event.nativeEvent.layout.y;
        }}
        style={{ marginTop: 24, borderTopWidth: 1, borderColor: palette.line }}
      >
        <DetailsSection
          primaryColor={colors[0]}
          value={details}
          onChange={(patch) =>
            setDetails((current) => ({ ...current, ...patch }))
          }
          category={category}
          onWarmthChosen={() => {
            warmthChosen.current = true;
          }}
          open={detailsOpen}
          onToggle={() => setDetailsOpen((open) => !open)}
          occasionError={shownErrors(t, errors, submitted).occasions}
          name={
            <NameField
              value={name}
              onChange={setName}
              category={category}
              colors={colors}
              // Once the keyboard is up, bring the field above the save button.
              onFocus={() =>
                setTimeout(() => scrollTo(fieldY.current.details), 350)
              }
            />
          }
        />
      </View>
      {item && onDelete ? (
        <DeleteLink onPress={() => setPrompt('delete')} />
      ) : null}
    </Sheet>
  );
}
