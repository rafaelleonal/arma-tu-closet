import type { FitNote } from '../../storage/fitNotes';
import type { PurchaseDraft } from '../purchase/purchaseDraft';
import type { usePurchasePhoto } from '../../hooks/usePurchasePhoto';
import React, { useContext, useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';
import { FitScope } from './FitScope';
import { FitSheet } from './FitEntry';
import { InlineFitSheet } from './InlineFit';
import { useUI } from '../ui';
import { useFitCopy } from './useFitCopy';
import { useShopCopy } from '../purchase/useShopCopy';
import type { usePurchaseVisual } from '../purchase/usePurchaseVisual';

export function useStoreFit(
  photo: Pick<ReturnType<typeof usePurchasePhoto>, 'uri' | 'source'>,
  visual: ReturnType<typeof usePurchaseVisual>,
  name: string | undefined,
  draft: { listing: boolean; sample: boolean },
  initial?: PurchaseDraft,
) {
  const { uri, source } = photo;
  const setup = useContext(FitScope);
  const [where, set] = useState<'history' | 'note'>();
  const [saved, record] = useState<{
    uri: string;
    name: string;
    note: FitNote;
  }>();
  const store = setup?.store;
  useEffect(() => {
    if (
      !store ||
      !initial?.fitId ||
      !initial.uri ||
      !initial.name ||
      uri !== initial.uri ||
      source
    )
      return;
    let active = true;
    const { uri: original, name: title, fitId } = initial;
    void store
      .load()
      .then((notes) => {
        const note = notes.find((n) => n.id === fitId);
        if (active && note)
          record(
            (previous) => previous ?? { uri: original, name: title, note },
          );
      })
      .catch(() => {
        /* A missing reference must not block the outfit. */
      });
    return () => {
      active = false;
    };
  }, [store, initial, uri, source]);
  const close = () => set(undefined);
  const receipt =
    saved && saved.uri === uri && saved.name === name ? saved.note : undefined;
  if (!setup || draft.listing || draft.sample) return { receipt: undefined };
  const history = () => set('history');
  const tried = uri && name ? () => set('note') : undefined;
  if (where === 'history')
    return { receipt, sheet: <FitSheet setup={setup} close={close} /> };
  if (where === 'note' && uri && name)
    return {
      receipt,
      sheet: (
        <InlineFitSheet
          setup={setup}
          name={name}
          photo={visual.art}
          prior={receipt}
          info={fitInfo(receipt, name, visual.reading, source, initial)}
          options={visual.reading.options}
          onDone={(note) => {
            record({ uri, name, note });
            close();
          }}
          onCancel={close}
        />
      ),
    };
  return { receipt, tried, history };
}

export function Tried({
  onTried,
  receipt,
}: {
  onTried?: () => void;
  receipt?: FitNote;
}) {
  const { palette: p } = useUI();
  const c = useFitCopy(),
    shop = useShopCopy();
  if (!onTried) return null;
  const style = { color: p.rust, fontSize: 15, fontWeight: '500' } as const;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onTried}
      style={{ minHeight: 44, justifyContent: 'center', alignItems: 'center' }}
    >
      <Text accessibilityLiveRegion="polite" style={style}>
        {receipt
          ? [receipt.size, c.fits[receipt.fit], shop.adjust].join(' · ')
          : shop.tried}
      </Text>
    </Pressable>
  );
}

function fitInfo(
  receipt: FitNote | undefined,
  name: string,
  reading: ReturnType<typeof usePurchaseVisual>['reading'],
  source?: 'camera' | 'library',
  initial?: PurchaseDraft,
) {
  if (receipt) {
    const saved = receipt.model;
    const model =
      saved === name
        ? ''
        : saved.startsWith(name + ' · ')
          ? saved.slice(name.length + 3)
          : saved;
    return { ...receipt, model };
  }
  const camera = source === 'camera' || (!source && initial?.camera);
  return { ...reading.info, size: camera ? reading.tagSize : '' };
}
