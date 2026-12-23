import type { FitNote } from '../../storage/fitNotes';
import { Tried } from '../fit-notes/useStoreFit';
import { useComparison } from './useComparison';
import React from 'react';
import { Text, View } from 'react-native';
import { type WardrobeItem } from '../../domain';
import {
  purchaseExcluded,
  type PurchaseCandidate,
} from '../../domain/purchase';
import { useCopy, type Copy } from '../../i18n';
import { selectedLook } from './purchaseDraft';
import { SampleMirror } from './SampleMirror';
import { PurchaseActions } from './PurchaseActions';
import { Sticker } from '../Sticker';
import { CandidateArt, OutfitView } from './OutfitView';
import { PieceTray, Again, Pager } from './ComparisonControls';
import { Button, useUI } from '../ui';
import type { ClosetSnapshot } from './PurchaseEntry';

type Props = ClosetSnapshot & {
  candidate: PurchaseCandidate;
  uri?: string;
  name?: string;
  onTried?: () => void;
  receipt?: FitNote;
  listing: boolean;
  restart: () => void;
  sampleChosen: boolean;
  onDetails?: () => void;
  link?: string;
  ids: string[];
  side: 'external' | 'closet';
  setSide: (value: 'external' | 'closet') => void;
  onSelect: (ids: string[]) => void;
  onDemo: () => void;
  onPass: () => void;
  onFit: (owned: WardrobeItem[]) => void;
  onSave?: (owned: WardrobeItem[]) => void;
  /** How saving stands: restored idea, in progress, failed. */
  idea: Pick<
    React.ComponentProps<typeof PurchaseActions>,
    'restored' | 'keeps' | 'saving' | 'error'
  >;
};

export function PurchaseResult({
  items,
  context,
  candidate,
  uri,
  name,
  onTried,
  receipt,
  listing,
  restart,
  sampleChosen: demo,
  onDetails,
  link,
  ids,
  onSelect,
  side,
  setSide,
  onDemo,
  onPass,
  onFit,
  onSave,
  idea,
}: Props) {
  const t = useCopy(),
    c = t.purchase;
  const { s } = useUI();
  const {
    looks,
    canFit,
    portrait: portraitFor,
  } = useComparison({ items, context, candidate, listing }, demo, uri);
  const index = selectedLook(looks, ids);
  if (index === -1)
    return (
      <View style={{ gap: 16 }}>
        <Text accessibilityRole="alert" style={s.subtitle}>
          {t.marketReview.missingLook}
        </Text>
        <Button
          label={t.marketReview.newOptions}
          onPress={() => onSelect([])}
        />
      </View>
    );
  const current = looks[index];
  if (!current) {
    return (
      <Missing
        excluded={purchaseExcluded(candidate, context)}
        empty={!items.length}
        demo={demo}
        onDemo={onDemo}
        restart={restart}
      />
    );
  }
  const { owned, alternative } = current;
  const isSample = demo || owned.some((i) => i.isDemo);
  const { label, active, showOwned, canSwap } = comparisonAction(
    c,
    candidate,
    side,
    alternative,
  );
  function move(step: number) {
    const next = looks[(index + step + looks.length) % looks.length];
    onSelect(next.owned.map((i) => i.id));
  }
  const toggle = canSwap
    ? () => setSide(showOwned ? 'external' : 'closet')
    : undefined;
  const { title, caption } = pieceInfo(t, listing, candidate, active, name);
  const contextLabel = owned.length
    ? sourceText(c, isSample, listing, showOwned, uri)
    : c.alone;
  const portrait = portraitFor(owned);
  const tried = <Tried onTried={onTried} receipt={receipt} />;
  const actions = onSave && (
    <PurchaseActions
      link={link}
      onSave={() => onSave(owned)}
      onPass={onPass}
      {...idea}
      onFit={
        showFit(canFit(owned), isSample, showOwned)
          ? () => onFit(owned)
          : undefined
      }
    />
  );
  if (portrait >= 0)
    return (
      <View style={{ gap: 8 }}>
        <SampleMirror
          portrait={portrait}
          uri={uri}
          name={name}
          coat={side === 'external'}
          setCoat={(coat) => setSide(coat ? 'external' : 'closet')}
          owned={owned}
          candidate={candidate}
          onDetails={onDetails}
        />
        <Pager index={index} count={looks.length} move={move} />
        {tried}
        {actions}
      </View>
    );
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.subtitle} accessibilityLiveRegion="polite">
        {contextLabel}
      </Text>
      <OutfitView
        candidate={candidate}
        listing={listing}
        uri={uri}
        owned={owned}
        replacement={showOwned}
        alternative={alternative}
        full={false}
        move={move}
        toggle={toggle}
        toggleLabel={label + ' · ' + title}
      />
      <Pager index={index} count={looks.length} move={move} />
      {!canSwap && <Text style={s.subtitle}>{c.noMatch}</Text>}
      <PieceTray
        title={title}
        caption={trayCaption(showOwned, listing, caption, c)}
        label={label}
        toggle={toggle}
        details={listing && !active ? onDetails : undefined}
        image={
          active ? (
            <Sticker item={active} maxWidth={42} maxHeight={50} rotate={-6} />
          ) : (
            <CandidateArt
              candidate={candidate}
              uri={uri}
              listing={listing}
              maxWidth={42}
              maxHeight={50}
              rotate={-6}
            />
          )
        }
      />
      {tried}
      {actions}
      {!actions && <Again onPress={restart} />}
    </View>
  );
}

function trayCaption(
  showOwned: boolean,
  listing: boolean,
  caption: string,
  c: Copy['purchase'],
) {
  return showOwned || listing ? caption : c.candidate + ' · ' + caption;
}

function showFit(ready: boolean, sample: boolean, showOwned: boolean) {
  return ready && !sample && !showOwned;
}

function comparisonAction(
  c: Copy['purchase'],
  candidate: PurchaseCandidate,
  side: 'external' | 'closet',
  alternative?: WardrobeItem,
) {
  const canSwap =
    Boolean(alternative) ||
    candidate.category === 'layer' ||
    candidate.category === 'accessory';
  const showOwned = canSwap && side === 'closet';
  const label = alternative
    ? showOwned
      ? c.candidate
      : c.alternativeLabel
    : showOwned
      ? c.putOn
      : c.takeOff;
  return {
    active: showOwned ? alternative : undefined,
    label,
    showOwned,
    canSwap,
  };
}

function sourceText(
  c: Copy['purchase'],
  sample: boolean,
  listing: boolean,
  showOwned: boolean,
  uri?: string,
) {
  const source = sample ? c.sample : c.mine;
  return listing || showOwned || uri ? source : [source, c.drawn].join(' · ');
}

function pieceInfo(
  t: Copy,
  listing: boolean,
  candidate: PurchaseCandidate,
  active?: WardrobeItem,
  name?: string,
) {
  if (active)
    return { title: active.name, caption: t.purchase.alternativeLabel };
  if (listing)
    return { title: t.listing.shortTitle, caption: t.listing.amount };
  const colors = [candidate.color, ...(candidate.otherColors ?? [])];
  return {
    title: name ?? t.categories[candidate.category],
    caption: t.list(colors.map((id) => t.colors[id])),
  };
}

function Missing({
  excluded,
  empty,
  demo,
  onDemo,
  restart,
}: {
  excluded: boolean;
  empty: boolean;
  demo: boolean;
  onDemo: () => void;
  restart: () => void;
}) {
  const { s } = useUI();
  const c = useCopy().purchase;
  return (
    <View style={{ gap: 16 }}>
      <Text accessibilityRole="alert" style={s.subtitle}>
        {excluded ? c.excluded : empty && !demo ? c.empty : c.noLook}
      </Text>
      {!excluded && !demo && <Button label={c.example} onPress={onDemo} />}
      <Again onPress={restart} />
    </View>
  );
}
