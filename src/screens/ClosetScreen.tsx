import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Outfit, WardrobeItem, Context } from '../domain';
import type { Autosave } from '../hooks/useAutosave';
import type { UpdateData } from '../hooks/useLocalData';
import { DemoBanner } from '../components/AppChrome';
import { Shelves } from '../components/closet/Shelves';
import { WardrobeIcon } from '../components/WardrobeIcon';
import { MotionPressable } from '../components/Feedback';
import { useTryOnAvailable } from '../hooks/useTryOn';
import { useBulkCutout } from '../hooks/useBulkCutout';
import { MirrorDemo } from '../components/try-on/MirrorDemo';

import { GlowButton } from '../components/GlowButton';
import { TenueSays } from '../components/onboarding/Guide';
import { DrawingSticker } from '../components/Sticker';
import { useUI } from '../components/ui';
import { useCopy } from '../i18n';
import { withDemo, withoutDemo } from './actions';

/* eslint-disable @typescript-eslint/no-require-imports -- Metro must drop this dependency from ordinary distribution bundles. */
const LocalFitEntry =
  __DEV__ ||
  (process.env.EXPO_PUBLIC_TENUE_SHOPPING_BETA === '1' && Platform.OS === 'ios')
    ? (
        require('../components/fit-notes/LocalFitEntry') as typeof import('../components/fit-notes/LocalFitEntry')
      ).LocalFitEntry
    : null;
/* eslint-enable @typescript-eslint/no-require-imports */

export function ClosetScreen({
  items,
  context,
  update,
  onAdd,
  onEdit,
  saved,
  onOpen,
  onTryOn,
  previewCloset,
  autosave,
}: {
  items: WardrobeItem[];
  context: Context;
  update: UpdateData;
  onAdd: () => void;
  onEdit: (item: WardrobeItem) => void;
  saved: Outfit[];
  onOpen: (o: Outfit) => void;
  onTryOn: () => void;
  previewCloset: boolean;
  autosave: Pick<Autosave, 'setNotice' | 'noticeAfterSave'>;
}) {
  const { palette: p } = useUI();
  const tryOnAvailable = useTryOnAvailable();
  const cutout = useBulkCutout(items, update);
  const t = useCopy();
  return (
    <>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 14,
        }}
      >
        <Text
          accessibilityRole="header"
          style={{
            color: p.ink,
            fontSize: 30,
            letterSpacing: -1,
            fontWeight: '600',
            flexShrink: 1,
          }}
        >
          {t.closet.title}
        </Text>
        {/* An empty closet has one way forward, below; the header does not repeat it. */}
        {items.length ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.closet.add}
            onPress={onAdd}
            style={{
              minHeight: 44,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <WardrobeIcon name="plus" size={16} color={p.rust} />
            <Text style={{ color: p.rust, fontSize: 14, fontWeight: '600' }}>
              {t.closet.addLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {items.some((item) => item.isDemo) ? (
        <View style={{ marginBottom: 16 }}>
          <DemoBanner onStart={() => update(withoutDemo)} />
        </View>
      ) : null}
      {LocalFitEntry && (
        <LocalFitEntry
          items={items}
          context={context}
          previewCloset={previewCloset}
          onNotice={autosave.setNotice}
        />
      )}
      {!items.length && <MirrorDemo />}
      {!items.length ? (
        <EmptyCloset
          onAdd={onAdd}
          onDemo={() => {
            // An existing closet is never replaced by the example.
            update((current) =>
              current.items.length ? current : withDemo(current, t.demoNames),
            );
            autosave.noticeAfterSave(t.notices.demoReady);
          }}
        />
      ) : (
        <>
          <Shelves
            items={items}
            saved={previewCloset ? [] : saved}
            onOpen={onOpen}
            onEdit={onEdit}
            onAdd={onAdd}
            onTryOn={tryOnAvailable && !previewCloset ? onTryOn : undefined}
          />
          {cutout.pending || cutout.progress ? (
            <CutoutAction
              pending={cutout.pending}
              progress={cutout.progress}
              onPress={() => void cutout.run()}
            />
          ) : null}
        </>
      )}
    </>
  );
}

export function BuildOutfitBar({ onPress }: { onPress: () => void }) {
  const { palette: p } = useUI();
  const t = useCopy();
  return (
    <View
      style={{
        marginHorizontal: 20,
        paddingTop: 6,
        paddingBottom: 4,
        maxWidth: 840,
        width: 'auto',
      }}
    >
      <MotionPressable
        accessibilityRole="button"
        accessibilityLabel={t.closet.build}
        onPress={onPress}
        style={{
          minHeight: 52,
          backgroundColor: p.ink,
          borderRadius: 30,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        <WardrobeIcon name="hanger" size={21} color={p.onInk} />
        <Text style={{ color: p.onInk, fontWeight: '600', fontSize: 16 }}>
          {t.closet.build}
        </Text>
      </MotionPressable>
    </View>
  );
}

/** Offers to cut out the person's photos on the phone; shows how far it got while it runs. */
function CutoutAction({
  pending,
  progress,
  onPress,
}: {
  pending: number;
  progress?: { done: number; total: number };
  onPress: () => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={!!progress}
      onPress={onPress}
      style={styles.cutout}
    >
      <Text style={{ color: palette.rust, fontSize: 15, fontWeight: '600' }}>
        {progress
          ? t.closet.cutoutProgress(progress.done, progress.total)
          : t.closet.cutoutAll(pending)}
      </Text>
      <Text style={{ color: palette.muted, fontSize: 13 }}>
        {t.closet.cutoutLocal}
      </Text>
    </Pressable>
  );
}

const SLOTS = ['tee', 'trousers', 'sneakers'] as const;

/** Tenue says the first step, the two places an outfit needs plus optional shoes, and the one button. */
function EmptyCloset({
  onAdd,
  onDemo,
}: {
  onAdd: () => void;
  onDemo: () => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  return (
    <>
      <TenueSays scene="boxes" size={96} mood="look" say={t.closet.emptyHint} />
      <View style={styles.slots}>
        {SLOTS.map((kind, index) => (
          <View key={kind} style={styles.slotColumn}>
            <View style={[styles.slot, { borderColor: palette.line }]}>
              <DrawingSticker
                kind={kind}
                maxWidth={64}
                maxHeight={64}
                style={{ opacity: 0.35 }}
              />
            </View>
            <Text
              style={{
                color: palette.muted,
                fontSize: 13,
                textAlign: 'center',
              }}
            >
              {t.closet.emptySlots[index]}
            </Text>
          </View>
        ))}
      </View>
      <Text style={[styles.progress, { color: palette.muted }]}>
        {t.closet.emptyProgress}
      </Text>
      <GlowButton label={t.closet.addShort} onPress={onAdd} />
      <Pressable
        accessibilityRole="button"
        onPress={onDemo}
        style={styles.link}
      >
        <Text style={[styles.linkText, { color: palette.muted }]}>
          {t.closet.showDemo}
        </Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  slots: { flexDirection: 'row', gap: 10, marginTop: 8 },
  slotColumn: { flex: 1, alignItems: 'center', gap: 8 },
  slot: {
    width: '100%',
    height: 108,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  link: { minHeight: 48, justifyContent: 'center', marginTop: 6 },
  cutout: { minHeight: 48, justifyContent: 'center', marginBottom: 6 },
  linkText: {
    fontSize: 15,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  progress: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
});
