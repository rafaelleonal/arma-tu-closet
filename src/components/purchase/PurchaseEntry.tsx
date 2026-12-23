import React, { useEffect, useRef, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import type { Context, WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import { WardrobeIcon } from '../WardrobeIcon';
import { useUI } from '../ui';
import { PurchaseSheet } from './PurchaseSheet';
import type { PurchaseDraft } from './purchaseDraft';
import { discardSessionPhotos } from '../../storage/sessionPhotos';

export type ClosetSnapshot = { items: WardrobeItem[]; context: Context };

/** Read-only by construction: this flow never receives an updater or an outfit action. */
export function PurchaseEntry(props: ClosetSnapshot) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<PurchaseDraft>();
  const [restoring, setRestoring] = useState(false);
  const saved = useRef<PurchaseDraft | undefined>(undefined);
  useEffect(
    () => () => {
      if (saved.current?.uri) void discardSessionPhotos([saved.current.uri]);
    },
    [],
  );
  function save(next?: PurchaseDraft) {
    const previous = saved.current;
    if (previous?.uri && previous.uri !== next?.uri)
      void discardSessionPhotos([previous.uri]);
    saved.current = next;
    setDraft(next);
  }
  const { palette: p, s } = useUI();
  const copy = useCopy();
  const t = copy.purchase;
  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setRestoring(false);
          setOpen(true);
        }}
        style={({ pressed }) => [
          s.row,
          {
            minHeight: 64,
            paddingHorizontal: 14,
            gap: 12,
            borderRadius: 22,
            backgroundColor: p.wash,
            paddingVertical: 8,
            marginBottom: 16,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <WardrobeIcon name="camera" size={26} color={p.ink} />
        <View style={{ flex: 1, gap: 3 }}>
          <Text
            style={{
              color: p.ink,
              fontWeight: '600',
              fontSize: 18,
              lineHeight: 23,
              letterSpacing: -0.3,
            }}
          >
            {t.title}
          </Text>
          <Text style={{ color: p.muted, fontSize: 14, lineHeight: 20 }}>
            {t.entryHint}
          </Text>
        </View>
        <WardrobeIcon name="next" size={17} color={p.muted} />
      </Pressable>
      {draft && (
        <View style={[s.row, { marginBottom: 16, gap: 12 }]}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setRestoring(true);
              setOpen(true);
            }}
            style={({ pressed }) => [
              s.row,
              { flex: 1, minHeight: 56, gap: 12, opacity: pressed ? 0.65 : 1 },
            ]}
          >
            {draft.listing ? (
              <Image
                source={require('../../../assets/demo/chamarra-mezclilla.png')}
                style={{ width: 42, height: 48 }}
                resizeMode="contain"
                accessible={false}
              />
            ) : (
              <WardrobeIcon name="hanger" color={p.ink} size={26} />
            )}
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: p.muted, fontSize: 13 }}>{t.forLater}</Text>
              <Text style={{ color: p.ink, fontSize: 15, fontWeight: '500' }}>
                {draft.listing
                  ? copy.listing.shortTitle
                  : (draft.name ?? copy.categories[draft.candidate.category])}
              </Text>
            </View>
            <WardrobeIcon name="next" color={p.muted} size={16} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => save()}
            style={{
              minHeight: 44,
              justifyContent: 'center',
              paddingHorizontal: 8,
            }}
          >
            <Text style={{ color: p.muted, fontSize: 14 }}>
              {t.removeDraft}
            </Text>
          </Pressable>
        </View>
      )}
      {open && (
        <PurchaseSheet
          {...props}
          initialDraft={restoring ? draft : undefined}
          replacing={!!draft && !restoring}
          onSaveDraft={save}
          onDiscardDraft={() => save()}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
