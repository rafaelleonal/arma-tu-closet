import React, { useContext, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { WardrobeItem } from '../../domain';
import { colorName, useCopy, type Copy } from '../../i18n';
import type { FitNote } from '../../storage/fitNotes';
import type { Idea } from '../../storage/purchaseIdeas';
import { STICKER_PAPER } from '../../theme/palettes';
import { persistShot } from '../capture/shot';
import { capturedItem } from '../itemForm';
import { FitScope } from '../fit-notes/FitScope';
import { InlineFitSheet } from '../fit-notes/InlineFit';
import { Sheet } from '../Sheet';
import { useUI } from '../ui';
import { ideaName } from './IdeaStrip';
import { CandidateArt } from './OutfitView';
import { MainAction } from './Scene';
import { useViewsCopy } from './useViewsCopy';

const colorsOf = ({ candidate }: Idea) => [
  candidate.color,
  ...(candidate.otherColors ?? []),
];

/** From an idea to a garment: its photo and cut-out are copied next to the closet's. */
async function garmentFrom(t: Copy, idea: Idea): Promise<WardrobeItem> {
  const photoUri = idea.uri ? await persistShot({ uri: idea.uri }) : undefined;
  const cutoutUri =
    photoUri && idea.art ? await persistShot({ uri: idea.art }) : undefined;
  const item = capturedItem(t, {
    id: `item-${Date.now()}`,
    category: idea.candidate.category,
    colors: colorsOf(idea),
    photoUri: photoUri ?? '',
  });
  return {
    ...item,
    name: ideaName(t, idea),
    photoUri,
    ...(cutoutUri ? { cutoutUri } : {}),
  };
}

export function BuySheet({
  idea,
  onAdd,
  onEdit,
  onClose,
}: {
  idea: Idea;
  /** Resolves once the closet with the garment is written. */
  onAdd: (item: WardrobeItem) => Promise<void>;
  onEdit: () => void;
  onClose: () => void;
}) {
  const t = useCopy();
  const c = useViewsCopy().buy;
  const { palette: p } = useUI();
  const setup = useContext(FitScope);
  const { note, setNote } = useIdeaNote(idea);
  const [sizing, setSizing] = useState(false);
  const [state, setState] = useState<'idle' | 'adding' | 'failed'>('idle');
  /** Kept between attempts, so trying again does not copy the photos twice. */
  const prepared = useRef<WardrobeItem | undefined>(undefined);
  const adding = state === 'adding';
  const name = ideaName(t, idea);
  async function add() {
    if (adding) return;
    setState('adding');
    try {
      prepared.current ??= await garmentFrom(t, idea);
      await onAdd(prepared.current);
    } catch {
      setState('failed');
    }
  }
  if (sizing && setup)
    return (
      <InlineFitSheet
        setup={setup}
        name={name}
        photo={idea.art}
        prior={note}
        info={
          note
            ? { ...note, model: note.model === name ? '' : note.model }
            : { brand: '', model: '', size: '', composition: '' }
        }
        options={[]}
        onDone={(saved) => {
          setNote(saved);
          setSizing(false);
        }}
        onCancel={() => setSizing(false)}
      />
    );
  return (
    <Sheet title={c.title} onClose={adding ? () => {} : onClose}>
      <View style={{ gap: 16 }}>
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 14,
            borderRadius: 24,
            backgroundColor: STICKER_PAPER,
          }}
        >
          <CandidateArt
            candidate={idea.candidate}
            uri={idea.art}
            listing={idea.listing}
            maxWidth={190}
            maxHeight={170}
            rotate={0}
          />
        </View>
        <View>
          <Row label={c.piece} value={name} onPress={onEdit} />
          <Row
            label={c.color}
            value={t.list(colorsOf(idea).map((id) => colorName(t, id)))}
            onPress={onEdit}
          />
          {setup && (
            <Row
              label={c.size}
              value={note?.size || c.addSize}
              pending={!note?.size}
              onPress={() => setSizing(true)}
            />
          )}
        </View>
        {state === 'failed' && (
          <Text
            accessibilityRole="alert"
            style={{ color: p.ink, fontSize: 14 }}
          >
            {c.failed}
          </Text>
        )}
        <View style={{ gap: 8 }}>
          <MainAction
            label={adding ? c.adding : c.add}
            disabled={adding}
            onPress={() => void add()}
          />
          <MainAction
            secondary
            label={c.notYet}
            disabled={adding}
            onPress={onClose}
          />
        </View>
      </View>
    </Sheet>
  );
}

/** The size the person noted for this piece, if it is still in Mis tallas. */
function useIdeaNote({ fitId }: Idea) {
  const store = useContext(FitScope)?.store;
  const [note, setNote] = useState<FitNote>();
  useEffect(() => {
    if (!store || !fitId) return;
    let live = true;
    store.load().then(
      (notes) => {
        const found = notes.find(({ id }) => id === fitId);
        if (live && found) setNote((current) => current ?? found);
      },
      () => {
        /* The garment can be added without its size. */
      },
    );
    return () => {
      live = false;
    };
  }, [store, fitId]);
  return { note, setNote };
}

function Row({
  label,
  value,
  pending,
  onPress,
}: {
  label: string;
  value: string;
  pending?: boolean;
  onPress: () => void;
}) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 52,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        borderBottomWidth: 1,
        borderColor: p.line,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text style={{ color: p.muted, fontSize: 15 }}>{label}</Text>
      <Text
        style={{
          color: pending ? p.rust : p.ink,
          fontSize: 16,
          fontWeight: '600',
          flexShrink: 1,
          textAlign: 'right',
        }}
      >
        {value}
      </Text>
    </Pressable>
  );
}
