import React from 'react';
import { Text, View } from 'react-native';
import { useCopy, type Copy } from '../../i18n';
import type { PurchaseCandidate } from '../../domain/purchase';
import type { useStoreFit } from '../fit-notes/useStoreFit';
import { Sheet } from '../Sheet';
import { Button, useUI } from '../ui';
import { ListingPreview } from './ListingPreview';
import { PurchaseEditor } from './PurchaseEditor';
import { Navigation } from './PurchaseNavigation';
import { PurchaseResult } from './PurchaseResult';
import { PurchaseStart } from './PurchaseStart';
import { SaleDraft } from './SaleDraft';
import { Says } from './Scene';
import type { Props, Step, usePurchaseFlow } from './usePurchaseFlow';
import { useShopCopy } from './useShopCopy';
import { useViewsCopy } from './useViewsCopy';
import type { StopReason } from './useWorn';

export type Stopped = { reason: StopReason; retry: () => void };
type Flow = ReturnType<typeof usePurchaseFlow>;
type ComparisonProps = {
  props: Props;
  flow: Flow;
  note: ReturnType<typeof useStoreFit>;
  store?: (ownedIds: string[]) => void;
  stopped?: Stopped;
};

/** The piece with the closet, without a person: the editor, the combinations and the sample listing. */
export function ComparisonSheet({
  props,
  flow,
  note,
  store,
  stopped,
}: ComparisonProps) {
  const sampleReview = !!props.sampleReview;
  const t = useCopy();
  const c = t.purchase;
  const {
    stage,
    visual,
    candidate,
    scroll,
    finish: onClose,
    resetScroll,
  } = flow;
  const shop = useShopCopy();
  const { s } = useUI();
  if (note.sheet) return note.sheet;
  const visible = visual.loading ? 'loading' : stage;
  const titles = {
    title: c.start,
    edit: shop.check,
    missing: shop.piece,
    replace: shop.usePhoto,
    examples: c.exampleLabel,
    details: c.details,
    sale: c.saleNav,
    result: shop.look,
  };
  // An idea keeps the pictures it has: correcting it saves, without asking for new ones.
  const saves = stage === 'edit' && flow.restored && !!store;
  return (
    <Sheet
      title={titles[stage]}
      onClose={onClose}
      hideHeader
      scrollRef={scroll}
      pinned={
        <Navigation
          title={titles[stage]}
          onClose={onClose}
          {...navigation(flow)}
        />
      }
      footer={<SheetAction flow={flow} saves={saves ? store : undefined} />}
    >
      <View testID="purchase-01e-flow">
        <SourcePicker flow={flow} sampleReview={sampleReview} />
        {stage === 'sale' && <SaleDraft onResetScroll={resetScroll} />}
        {isListing(stage) && <ListingPreview />}
        {visual.loading && (
          <Text accessibilityLiveRegion="polite" style={s.subtitle}>
            {shop.read}
          </Text>
        )}
        {stage === 'result' && stopped && <Stop stopped={stopped} />}
        {(visible === 'edit' || visible === 'missing') && (
          <Editing flow={flow} note={note} saves={!!saves} />
        )}
        {visible === 'result' && candidate && (
          <Result
            props={props}
            flow={flow}
            note={note}
            store={store}
            stopped={stopped}
            candidate={candidate}
          />
        )}
      </View>
    </Sheet>
  );
}

function footerLabel(stage: Step, t: Copy, loading: boolean) {
  if (loading) return undefined;
  if (stage !== 'edit' && stage !== 'examples' && stage !== 'details')
    return undefined;
  const label =
    stage === 'edit'
      ? t.marketReview.try
      : stage === 'details'
        ? t.common.back
        : t.listing.compare;
  return label;
}

function Result({
  props: { items, context, keepsIdeas },
  flow,
  note,
  store,
  stopped,
  candidate,
}: ComparisonProps & { candidate: PurchaseCandidate }) {
  const { draft, name, visual } = flow;
  return (
    <PurchaseResult
      onTried={note.tried}
      candidate={candidate}
      items={items}
      context={context}
      listing={draft.listing}
      sampleChosen={draft.sample}
      ids={draft.ids}
      side={draft.side}
      setSide={draft.setSide}
      onSelect={draft.setIds}
      onDemo={() => {
        draft.setSample(true);
        draft.resetOutfit();
        flow.resetScroll();
      }}
      uri={visual.art}
      name={name}
      receipt={note.receipt}
      link={draft.link}
      onDetails={draft.listing ? () => flow.go('details') : undefined}
      onSave={store && ((owned) => store(owned.map(({ id }) => id)))}
      idea={{
        restored: flow.restored,
        keeps: keepsIdeas,
        saving: flow.saving,
        error: flow.saveError,
        later: stopped?.reason === 'quota',
      }}
      onPass={flow.restored ? undefined : flow.finish}
      restart={flow.restart}
    />
  );
}

/** Reversible corrections of what the phone read. */
function Editing({
  flow,
  note,
  saves,
}: {
  flow: Flow;
  note: ReturnType<typeof useStoreFit>;
  saves: boolean;
}) {
  const { visual, draft, category, colors } = flow;
  const { s } = useUI();
  const shop = useShopCopy();
  return (
    <>
      <PurchaseEditor
        uri={visual.art}
        name={flow.name}
        receipt={note.receipt}
        hasPhoto={!!flow.photo.uri}
        worn={!!visual.worn}
        price={flow.price}
        onPrice={draft.setPrice}
        brand={visual.reading.info.brand}
        category={category}
        colors={colors}
        link={draft.link}
        onLinkChange={draft.setLink}
        onCategory={(value, exact) => {
          if (value !== category) draft.resetOutfit();
          draft.setCategory(value, exact);
        }}
        onColors={(values) => {
          // Other colors bring other outfits; the one on screen may not be there.
          draft.resetOutfit();
          draft.setColors(values);
        }}
        onTried={note.tried}
        onReplacePhoto={flow.changePhoto}
      />
      {saves && flow.saveError && (
        <Text accessibilityRole="alert" style={s.subtitle}>
          {shop.saveErrors[flow.saveError]}
        </Text>
      )}
    </>
  );
}

function SheetAction({
  flow,
  saves,
}: {
  flow: Flow;
  saves?: (ownedIds: string[]) => void;
}) {
  const t = useCopy();
  const shop = useShopCopy();
  const label = footerLabel(flow.stage, t, flow.visual.loading);
  if (!label) return null;
  return (
    <Button
      label={saves ? (flow.saving ? shop.saving : shop.saveChanges) : label}
      disabled={!flow.candidate || flow.saving}
      onPress={() => (saves ? saves(flow.draft.ids) : flow.go('result'))}
    />
  );
}

/** Why there is no picture, before the combinations that still work without one. */
function Stop({ stopped: { reason, retry } }: { stopped: Stopped }) {
  const c = useViewsCopy().stopped;
  const { palette: p } = useUI();
  return (
    <View style={{ marginBottom: 10 }}>
      <Says mood="look" size={72} live say={c[reason]} hint={c.meanwhile}>
        {reason === 'other' && (
          <Text
            accessibilityRole="button"
            onPress={retry}
            style={{
              color: p.rust,
              fontSize: 15,
              fontWeight: '600',
              paddingVertical: 12,
            }}
          >
            {c.retry}
          </Text>
        )}
      </Says>
    </View>
  );
}

function isListing(stage: Step) {
  return stage === 'examples' || stage === 'details';
}

function navigation({ stage, photo, back, draft, visual, go, root }: Flow) {
  return {
    back: root || photo.busy ? undefined : back,
    edit:
      stage === 'result' && !draft.listing && !visual.loading
        ? () => go('edit')
        : undefined,
  };
}
function SourcePicker({
  flow,
  sampleReview,
}: {
  flow: Flow;
  sampleReview: boolean;
}) {
  const { stage, photo, go, draft } = flow;
  if (stage !== 'title' && stage !== 'replace') return null;
  return (
    <PurchaseStart
      photo={photo}
      replacing={stage === 'replace'}
      showExamples={
        process.env.EXPO_PUBLIC_TENUE_SHOPPING_BETA !== '1' &&
        !sampleReview &&
        stage === 'title'
      }
      onManual={() => go('missing')}
      onListing={() => {
        draft.setListing(true);
        go('examples');
      }}
    />
  );
}
