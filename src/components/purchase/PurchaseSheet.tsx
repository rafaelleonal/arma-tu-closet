import React from 'react';
import { Text, View } from 'react-native';
import { usePurchaseFlow, type Props, type Step } from './usePurchaseFlow';
import { useShopCopy } from './useShopCopy';
import { useStoreFit } from '../fit-notes/useStoreFit';
import { useCopy, type Copy } from '../../i18n';
import { Button, useUI } from '../ui';
import { Passed } from './PurchaseActions';
import { ModalHost } from '../ModalHost';
import { Sheet } from '../Sheet';

import { PurchaseResult } from './PurchaseResult';
import { ListingPreview } from './ListingPreview';
import { SaleDraft } from './SaleDraft';
import { PurchaseEditor } from './PurchaseEditor';
import { PurchaseStart } from './PurchaseStart';
import { Navigation } from './PurchaseNavigation';
import { PurchaseFitting } from './PurchaseFitting';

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

/** Sheet, sizes and Mirror share one window; only the screen inside it changes. */
export function PurchaseSheet(props: Props) {
  return (
    <ModalHost>
      <PurchaseScreens {...props} />
    </ModalHost>
  );
}

function PurchaseScreens(props: Props) {
  const flow = usePurchaseFlow(props);
  const { photo, visual, name, draft, fitting, setFitting, save } = flow;
  const note = useStoreFit(photo, visual, name, draft, props.initialDraft);
  const store = save
    ? (owned: Parameters<typeof save>[0]) => save(owned, note.receipt?.id)
    : undefined;
  if (fitting) {
    return (
      <PurchaseFitting
        {...fitting}
        onClose={() => setFitting(undefined)}
        onSaveForLater={() => {
          // Back to the sheet, where a failure to save can be read and retried.
          setFitting(undefined);
          void store?.(fitting.owned);
        }}
      />
    );
  }
  return (
    <ComparisonSheet props={props} flow={flow} note={note} store={store} />
  );
}

type Flow = ReturnType<typeof usePurchaseFlow>;
type ComparisonProps = {
  props: Props;
  flow: Flow;
  note: ReturnType<typeof useStoreFit>;
  store?: Flow['save'];
};

function ComparisonSheet({ props, flow, note, store }: ComparisonProps) {
  const { items, context, keepsIdeas } = props;
  const { entry, sampleReview } = entryOptions(props);
  const t = useCopy();
  const c = t.purchase;
  const {
    stage,
    visual,
    category,
    colors,
    name,
    photo,
    changePhoto,
    candidate,
    scroll,
    draft,
    finish: onClose,
    setFitting,
    go,
    resetScroll,
    restart,
  } = flow;
  const shop = useShopCopy();
  const { s } = useUI();
  if (note.sheet) return note.sheet;
  const label = footerLabel(stage, t, visual.loading);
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
    pass: c.title,
  };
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
          {...navigation(flow, entry)}
        />
      }
      footer={
        label ? (
          <Button
            label={label}
            disabled={!candidate}
            onPress={() => go('result')}
          />
        ) : undefined
      }
    >
      <View testID="purchase-01e-flow">
        <SourcePicker
          flow={flow}
          sampleReview={sampleReview}
          history={note.history}
        />
        {stage === 'sale' && <SaleDraft onResetScroll={resetScroll} />}
        {isListing(stage) && <ListingPreview />}
        {visual.loading && (
          <Text accessibilityLiveRegion="polite" style={s.subtitle}>
            {shop.read}
          </Text>
        )}
        {(visible === 'edit' || visible === 'missing') && (
          <PurchaseEditor
            uri={visual.art}
            name={name}
            receipt={note.receipt}
            hasPhoto={!!photo.uri}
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
            onReplacePhoto={changePhoto}
          />
        )}
        {visible === 'result' && candidate && (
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
              resetScroll();
            }}
            uri={visual.art}
            name={name}
            receipt={note.receipt}
            link={draft.link}
            onDetails={draft.listing ? () => go('details') : undefined}
            onSave={store}
            idea={{
              restored: flow.restored,
              keeps: keepsIdeas,
              saving: flow.saving,
              error: flow.saveError,
            }}
            onPass={() => go('pass')}
            onFit={(owned) => {
              draft.setIds(owned.map((i) => i.id));
              setFitting(owned);
            }}
            restart={restart}
          />
        )}

        {stage === 'pass' && (
          <Passed
            restored={flow.restored}
            onUndo={flow.back}
            onClose={onClose}
          />
        )}
      </View>
    </Sheet>
  );
}

function entryOptions({ entry = 'title', sampleReview = false }: Props) {
  return { entry, sampleReview };
}

function isListing(stage: Step) {
  return stage === 'examples' || stage === 'details';
}

function navigation(
  { stage, photo, back, draft, visual, go }: Flow,
  entry: Step,
) {
  return {
    back: stage === entry || photo.busy ? undefined : back,
    edit:
      stage === 'result' && !draft.listing && !visual.loading
        ? () => go('edit')
        : undefined,
  };
}
function SourcePicker({
  flow,
  sampleReview,
  history,
}: {
  flow: Flow;
  sampleReview: boolean;
  history?: () => void;
}) {
  const { stage, photo, go, draft } = flow;
  if (stage !== 'title' && stage !== 'replace') return null;
  return (
    <PurchaseStart
      photo={photo}
      replacing={stage === 'replace'}
      onHistory={stage === 'title' ? history : undefined}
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
