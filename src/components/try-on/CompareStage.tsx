import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { useCopy } from '../../i18n';
import { LookViewer, type Look } from './LookViewer';
import { NameTag } from '../NameTag';
import { Button, useUI } from '../ui';

import { QuietLink } from './Mirror';
import {
  ORIGINAL,
  pendingGarments,
  readyGarments,
  shownView,
  type TryOnGarment,
  type TryOnSession,
} from './session';
import { GarmentArt } from './Tile';

/** Where a jacket would sit on a full-length photo. Only the simulation draws it. */
function SimulatedGarment({ garment }: { garment: TryOnGarment }) {
  return (
    <View pointerEvents="none" style={styles.simulated}>
      <View style={styles.simulatedArt}>
        <GarmentArt garment={garment} />
      </View>
    </View>
  );
}

/** Two results next to each other, each cropped around its centre and named. */
function SideBySide({ session }: { session: TryOnSession }) {
  const pair = readyGarments(session).slice(0, 2);
  return (
    <View style={[StyleSheet.absoluteFill, styles.split]}>
      {pair.map((garment) => {
        const variant = session.variants[garment.key];
        if (variant?.status !== 'ready') return null;
        return (
          <View key={garment.key} style={styles.half}>
            <Image
              accessible={false}
              source={{ uri: variant.imageUri }}
              resizeMode="cover"
              style={StyleSheet.absoluteFill}
            />
            {variant.simulated ? <SimulatedGarment garment={garment} /> : null}
            <NameTag item={garment} style={styles.halfTag} />
          </View>
        );
      })}
    </View>
  );
}

function useLooks(session: TryOnSession) {
  const copy = useCopy().tryOn;
  const looks: Look[] = [
    {
      key: ORIGINAL,
      name:
        session.personUri === session.originalUri
          ? copy.myPhoto
          : copy.currentBase,
      source: { uri: session.personUri },
    },
  ];
  for (const item of readyGarments(session)) {
    const result = session.variants[item.key];
    if (result.status !== 'ready') continue;
    looks.push({
      key: item.key,
      name: item.name,
      source: { uri: result.imageUri },
      badge: result.simulated ? copy.simulated : copy.approximate,
      overlay: result.simulated ? (
        <SimulatedGarment garment={item} />
      ) : undefined,
      thumbnail: result.simulated ? <GarmentArt garment={item} /> : undefined,
    });
  }
  return looks;
}

export function CompareStage({
  session,
  insets,
  onView,
  onAnother,
  onContinueLook,
  onWear,
  onClose,
}: {
  session: TryOnSession;
  insets: EdgeInsets;
  onView: (view: string) => void;
  onAnother: () => void;
  onContinueLook: () => void;
  /** Offered for a closet garment: builds an outfit around the one in view. */
  onWear?: (itemId: string) => void;
  onClose: () => void;
}) {
  const { palette } = useUI();
  const copy = useCopy().tryOn;
  const [split, setSplit] = useState(false);
  const { garment, simulated } = shownView(session);
  const looks = useLooks(session);
  const canContinue = !!garment && !simulated && !split;
  const hasAction =
    !!onWear && !split && readyGarments(session).some((item) => item.itemId);
  return (
    <LookViewer
      looks={looks}
      current={session.view}
      insets={insets}
      onClose={onClose}
      onPick={(key) => {
        setSplit(false);
        onView(key);
      }}
      split={split ? <SideBySide session={session} /> : undefined}
      splitBadge={looks[1]?.badge}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text
          style={{ flex: 1, color: palette.ink, fontWeight: '600' }}
          numberOfLines={2}
        >
          {split ? copy.sideBySide : (garment?.name ?? copy.myPhoto)}
        </Text>
        {looks.length > 2 ? (
          <QuietLink
            label={split ? copy.oneByOne : copy.sideBySide}
            onPress={() => setSplit((value) => !value)}
          />
        ) : null}
        <QuietLink label={copy.another} onPress={onAnother} />
      </View>
      {pendingGarments(session).length ? (
        <Text accessibilityLiveRegion="polite" style={{ color: palette.muted }}>
          {copy.generating}
        </Text>
      ) : null}
      <Text style={[styles.note, { color: palette.muted }]}>
        {copy.fitNote}
      </Text>
      <CompareActions
        itemId={garment?.itemId}
        canContinue={canContinue}
        onContinueLook={onContinueLook}
        onWear={hasAction ? onWear : undefined}
      />
    </LookViewer>
  );
}

function CompareActions({
  itemId,
  canContinue,
  onContinueLook,
  onWear,
}: {
  itemId?: string;
  canContinue: boolean;
  onContinueLook: () => void;
  onWear?: (itemId: string) => void;
}) {
  const copy = useCopy().tryOn;
  return (
    <>
      {canContinue ? (
        <Button label={copy.continueLook} onPress={onContinueLook} />
      ) : null}
      {onWear ? (
        <Button
          secondary
          label={copy.wearThis}
          disabled={!itemId}
          onPress={() => {
            if (itemId) onWear(itemId);
          }}
          style={styles.main}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  simulated: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '26%',
    alignItems: 'center',
  },
  simulatedArt: {
    width: 132,
    height: 150,
    borderRadius: 18,
    overflow: 'hidden',
    transform: [{ rotate: '-3deg' }],
    boxShadow: '0px 6px 18px rgba(0, 0, 0, 0.22)',
  },
  split: { flexDirection: 'row', gap: 2 },
  half: { flex: 1, overflow: 'hidden' },
  halfTag: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 40,
    justifyContent: 'center',
  },
  note: { fontSize: 12, lineHeight: 18 },
  main: { minHeight: 56, borderRadius: 28 },
});
