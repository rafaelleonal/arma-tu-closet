import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createFitNoteStore } from '../../storage/fitNotes';
import { purchaseIdeas } from '../../storage/purchaseIdeaFiles';
import { purchaseConsent } from '../../storage/purchaseConsentStore';
import { useShopCopy } from '../purchase/useShopCopy';
import { useViewsCopy } from '../purchase/useViewsCopy';
import { DeleteRow } from '../settings/DeleteRow';
import { ExpandRow, Note } from '../settings/rows';
import { Button } from '../ui';

const stores = {
  sizes: createFitNoteStore(AsyncStorage),
  ideas: purchaseIdeas,
};
type Kind = keyof typeof stores;
const KINDS: Kind[] = ['sizes', 'ideas'];

/** Sizes and ideas live outside the closet, so Ajustes is where they can be deleted at once. */
export function ShoppingDeletion() {
  const c = useShopCopy().data;
  /** `undefined` under a key when the saved data cannot be read: it can still be deleted. */
  const [counts, setCounts] = useState<
    Partial<Record<Kind, number | undefined>>
  >({});
  useEffect(() => {
    let live = true;
    for (const kind of KINDS)
      stores[kind].load().then(
        ({ length }) => {
          if (live && length) setCounts((all) => ({ ...all, [kind]: length }));
        },
        () => {
          if (live) setCounts((all) => ({ ...all, [kind]: undefined }));
        },
      );
    return () => {
      live = false;
    };
  }, []);
  return KINDS.filter((kind) => kind in counts).map((kind) => (
    <DeleteRow
      key={kind}
      title={c.clear[kind]}
      warning={c.confirm[kind](counts[kind])}
      done={c.done[kind]}
      onDelete={() => stores[kind].clear()}
    />
  ));
}

/** What the one-time permission covers, and how to go back to being asked. */
export function PhotoPermission() {
  const c = useViewsCopy().consent;
  const [state, setState] = useState<'given' | 'withdrawn' | 'failed'>();
  useEffect(() => {
    let live = true;
    purchaseConsent.given().then(
      (given) => {
        if (live && given) setState('given');
      },
      () => {
        /* What cannot be read is asked again, so there is nothing to withdraw. */
      },
    );
    return () => {
      live = false;
    };
  }, []);
  if (!state) return null;
  const withdrawn = state === 'withdrawn';
  return (
    <ExpandRow title={c.title} value={withdrawn ? c.asking : c.allowed}>
      {() => (
        <>
          <Note>
            {withdrawn ? c.withdrawn : state === 'failed' ? c.failed : c.given}
          </Note>
          {!withdrawn && (
            <View style={{ alignItems: 'flex-start' }}>
              <Button
                small
                secondary
                label={c.withdraw}
                onPress={() =>
                  void purchaseConsent.withdraw().then(
                    () => setState('withdrawn'),
                    () => setState('failed'),
                  )
                }
              />
            </View>
          )}
        </>
      )}
    </ExpandRow>
  );
}
