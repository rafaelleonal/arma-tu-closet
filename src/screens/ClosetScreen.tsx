import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { WardrobeItem } from '../domain';
import type { UpdateData } from '../hooks/useLocalData';
import { DemoBanner } from '../components/AppChrome';
import { ClosetGrid } from '../components/ClosetGrid';
import { useTryOnAvailable } from '../hooks/useTryOn';
import { useBulkCutout } from '../hooks/useBulkCutout';
import { MirrorDemo } from '../components/try-on/MirrorDemo';
import { TryOnCard } from '../components/try-on/TryOnCard';
import { GlowButton } from '../components/GlowButton';
import { TenueSays } from '../components/onboarding/Guide';
import { DrawingSticker } from '../components/Sticker';
import { Button, useUI } from '../components/ui';
import { useCopy } from '../i18n';
import { withDemo, withoutDemo } from './actions';

export function ClosetScreen({
  items,
  update,
  onAdd,
  onEdit,
  onManual,
  onTryOn,
  previewCloset,
  onDemoReady,
}: {
  items: WardrobeItem[];
  update: UpdateData;
  onAdd: () => void;
  onEdit: (item: WardrobeItem) => void;
  onManual: () => void;
  onTryOn: () => void;
  previewCloset: boolean;
  onDemoReady: () => void;
}) {
  const { s } = useUI();
  const tryOnAvailable = useTryOnAvailable();
  const cutout = useBulkCutout(items, update);
  const t = useCopy();
  return (
    <>
      <View style={[s.pageHeading, { columnGap: 12, rowGap: 8 }]}>
        <Text accessibilityRole="header" style={s.title}>
          {t.closet.title}
        </Text>
        {/* An empty closet has one way forward, below; the header does not repeat it. */}
        {items.length ? (
          <Button
            label={t.closet.addShort}
            onPress={onAdd}
            small
            style={{ borderRadius: 22 }}
          />
        ) : null}
      </View>
      {items.some((item) => item.isDemo) ? (
        <View style={{ marginBottom: 16 }}>
          <DemoBanner onStart={() => update(withoutDemo)} />
        </View>
      ) : null}
      <MirrorDemo />
      {!items.length ? (
        <EmptyCloset
          onAdd={onAdd}
          onDemo={() => {
            // An existing closet is never replaced by the example.
            update((current) =>
              current.items.length ? current : withDemo(current, t.demoNames),
            );
            onDemoReady();
          }}
        />
      ) : (
        <>
          {tryOnAvailable && !previewCloset ? (
            <View style={{ marginBottom: 16 }}>
              <TryOnCard suggested={[]} onPress={onTryOn} />
            </View>
          ) : null}
          {cutout.pending || cutout.progress ? (
            <CutoutAction
              pending={cutout.pending}
              progress={cutout.progress}
              onPress={() => void cutout.run()}
            />
          ) : null}
          <ClosetGrid items={items} onEdit={onEdit} />
        </>
      )}
      {items.length ? (
        <Button
          secondary
          label={t.closet.build}
          onPress={onManual}
          style={{ marginTop: 24 }}
        />
      ) : null}
    </>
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
