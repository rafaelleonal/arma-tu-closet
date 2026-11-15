import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import type { Context, Outfit } from '../domain';
import type { LocalData } from '../storage/local';
import type { UpdateData } from '../hooks/useLocalData';
import { useStylist } from '../hooks/useStylist';
import { SwapSheet, type SwapTarget } from '../components/OutfitSheets';
import { Sheet, useSheetStageHeight } from '../components/Sheet';
import { LookField } from '../components/stylist/LookField';
import {
  StylistMissing,
  StylistSummary,
} from '../components/stylist/StylistAnswer';
import { StylistFooter } from '../components/stylist/StylistFooter';
import {
  goalWithLook,
  stylistMessage,
  type StylistView,
} from '../components/stylist/stylistView';
import { OutfitDeck } from '../components/today/OutfitDeck';
import { SectionLabel, useUI } from '../components/ui';
import { useCopy } from '../i18n';
import type { OutfitActions } from './actions';

/** Header, the line about the note, the page dots, the actions and padding. */
const AROUND_STAGE = 390;

type Answer = Extract<StylistView, { kind: 'answer' }>;

/**
 * Asks the AI for a look in the person's words, with their own garments. Nothing is sent until
 * the button is pressed; closing the sheet cancels a request on its way.
 */
export function StylistSheet({
  data,
  context,
  update,
  actions,
  saveError,
  anchorId,
  onClose,
}: {
  data: LocalData;
  context: Context;
  update: UpdateData;
  actions: OutfitActions;
  saveError: string;
  /** The garment every look must include. */
  anchorId?: string;
  onClose: () => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const [look, setLook] = useState(data.styleGoal?.look ?? '');
  const [swap, setSwap] = useState<(SwapTarget & { lookId: string }) | null>(
    null,
  );
  // Looks with a garment changed by the person, keyed by the look the AI proposed.
  const [adjusted, setAdjusted] = useState<Record<string, Outfit>>({});
  const [swapProblem, setSwapProblem] = useState('');
  const stylist = useStylist({ wardrobe: data.items, context, anchorId });
  const { view } = stylist;
  const pending = view.kind === 'pending';
  const anchor = anchorId
    ? data.items.find((item) => item.id === anchorId)
    : undefined;

  function ask() {
    if (pending) return;
    const trimmed = look.trim();
    setLook(trimmed);
    setAdjusted({});
    setSwapProblem('');
    const goal = goalWithLook(data.styleGoal, trimmed);
    // Only the look changes; the rest of the goal and every preference stay as they are.
    if (goal)
      update((current) => {
        const next = goalWithLook(current.styleGoal, trimmed);
        return next ? { ...current, styleGoal: next } : current;
      });
    stylist.request(trimmed);
  }

  if (swap)
    return (
      <SwapSheet
        data={data}
        context={context}
        swap={swap}
        onClose={() => setSwap(null)}
        onResult={(change) => {
          if (change.status !== 'swapped') {
            setSwapProblem(t.problems.swap(change.problem, swap.category));
            setSwap(null);
            return;
          }
          setSwapProblem('');
          setAdjusted((current) => ({
            ...current,
            [swap.lookId]: change.outfit,
          }));
          setSwap(null);
        }}
      />
    );

  return (
    <Sheet
      title={t.stylist.title}
      onClose={onClose}
      footer={
        <StylistFooter
          pending={pending}
          onAsk={ask}
          onCancel={stylist.cancel}
        />
      }
    >
      {saveError ? (
        <Text
          accessibilityRole="alert"
          style={{ color: palette.rust, marginBottom: 12 }}
        >
          {saveError}
        </Text>
      ) : null}
      {anchor ? (
        <Text style={s.subtitle}>{t.stylist.withItem(anchor.name)}</Text>
      ) : null}
      <LookField
        value={look}
        onChange={setLook}
        onSubmit={ask}
        editable={!pending}
      />
      {view.kind === 'problem' || view.kind === 'error' ? (
        <Text
          accessibilityRole="alert"
          style={{ color: palette.rust, marginTop: 18, lineHeight: 20 }}
        >
          {stylistMessage(t, view)}
        </Text>
      ) : null}
      {swapProblem ? (
        <Text
          accessibilityRole="alert"
          style={{ color: palette.rust, marginTop: 18, lineHeight: 20 }}
        >
          {swapProblem}
        </Text>
      ) : null}
      {view.kind === 'answer' ? (
        <StylistResultView
          view={view}
          data={data}
          adjusted={adjusted}
          anchorId={anchorId}
          actions={actions}
          onSwap={setSwap}
          onWorn={(outfit) => {
            actions.worn(outfit);
            onClose();
          }}
        />
      ) : null}
    </Sheet>
  );
}

function StylistResultView({
  view,
  data,
  adjusted,
  anchorId,
  actions,
  onSwap,
  onWorn,
}: {
  view: Answer;
  data: LocalData;
  adjusted: Record<string, Outfit>;
  anchorId?: string;
  actions: OutfitActions;
  onSwap: (swap: SwapTarget & { lookId: string }) => void;
  onWorn: (outfit: Outfit) => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const compact = data.appearance.outfitLayout === 'compact';
  const stageHeight = useSheetStageHeight(AROUND_STAGE, compact);
  const { result } = view;
  const shown = result.looks.map((look) => ({
    lookId: look.outfit.id,
    outfit: adjusted[look.outfit.id] ?? look.outfit,
    // The note describes the look as proposed; after a swap it no longer applies.
    note: adjusted[look.outfit.id] ? '' : look.note,
  }));
  const unique = shown.filter(
    (entry, index) =>
      shown.findIndex((other) => other.outfit.id === entry.outfit.id) === index,
  );
  const outfits = unique.map((entry) => entry.outfit);
  const captions = Object.fromEntries(
    unique.map((entry) => [
      entry.outfit.id,
      entry.note ? (
        <>
          <SectionLabel>{t.stylist.fromAi}</SectionLabel>
          <Text style={[styles.note, { color: palette.ink }]}>
            {entry.note}
          </Text>
        </>
      ) : null,
    ]),
  );
  return (
    <>
      <StylistSummary summary={result.summary} keyItems={result.keyItems} />
      {view.noLooks ? (
        <Text style={[s.subtitle, { marginTop: 18 }]}>{t.stylist.noLooks}</Text>
      ) : (
        <>
          <Text style={[s.sectionTitle, { marginTop: 28, marginBottom: 14 }]}>
            {t.stylist.looks}
          </Text>
          <OutfitDeck
            key={outfits.map((outfit) => outfit.id).join('|')}
            outfits={outfits}
            compact={compact}
            showReasons={data.appearance.showReasons}
            stageHeight={stageHeight}
            pinnedItemId={anchorId}
            isSaved={actions.isSaved}
            onFavorite={actions.favorite}
            onWorn={onWorn}
            captions={captions}
            onItem={(outfit, piece) => {
              const entry = unique.find(
                (value) => value.outfit.id === outfit.id,
              );
              if (entry)
                onSwap({
                  outfit,
                  category: piece.category,
                  lookId: entry.lookId,
                });
            }}
          />
        </>
      )}
      <StylistMissing missing={result.missing} />
    </>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 15, lineHeight: 22, marginTop: -6 },
});
