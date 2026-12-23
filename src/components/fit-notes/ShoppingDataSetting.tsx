import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createFitNoteStore } from '../../storage/fitNotes';
import { purchaseIdeas } from '../../storage/purchaseIdeaFiles';
import { useShopCopy } from '../purchase/useShopCopy';
import { useUI } from '../ui';

const stores = {
  sizes: createFitNoteStore(AsyncStorage),
  ideas: purchaseIdeas,
};
type Kind = keyof typeof stores;
/** `undefined` when the saved data cannot be read: it can still be deleted. */
type Counts = Partial<Record<Kind, number | undefined>>;

/** Sizes and ideas live outside the closet, so Ajustes is where they can be deleted at once. */
export function ShoppingDataSetting() {
  const { palette: p } = useUI();
  const c = useShopCopy().data;
  const [counts, setCounts] = useState<Counts>({});
  const [asking, setAsking] = useState<Kind>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    let live = true;
    for (const kind of ['sizes', 'ideas'] as const)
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
  async function clear(kind: Kind) {
    setBusy(true);
    try {
      await stores[kind].clear();
      setCounts((all) =>
        Object.fromEntries(
          Object.entries(all).filter(([other]) => other !== kind),
        ),
      );
      setNotice(c.done[kind]);
    } catch {
      setNotice(c.failed);
    } finally {
      setBusy(false);
      setAsking(undefined);
    }
  }
  const action = (label: string, onPress: () => void) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      disabled={busy}
      onPress={onPress}
      style={{ minHeight: 44, justifyContent: 'center' }}
    >
      <Text style={{ color: p.rust, fontSize: 14, fontWeight: '600' }}>
        {label}
      </Text>
    </Pressable>
  );
  return (
    <>
      {(['sizes', 'ideas'] as const)
        .filter((kind) => kind in counts)
        .map((kind) =>
          asking === kind ? (
            <View key={kind} style={{ gap: 4 }}>
              <Text accessibilityRole="alert" style={{ color: p.ink }}>
                {c.confirm[kind](counts[kind])}
              </Text>
              <View style={{ flexDirection: 'row', gap: 24 }}>
                {action(c.keep, () => setAsking(undefined))}
                {action(c.remove, () => void clear(kind))}
              </View>
            </View>
          ) : (
            action(c.clear[kind], () => {
              setNotice('');
              setAsking(kind);
            })
          ),
        )}
      {!!notice && (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: p.muted, fontSize: 13 }}
        >
          {notice}
        </Text>
      )}
    </>
  );
}
