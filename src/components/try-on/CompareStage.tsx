import React, { useState } from 'react';
import { AccessibilityInfo, Image, StyleSheet, Text, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { useCopy, type Copy } from '../../i18n';
import { useFeedback } from '../Feedback';
import { NameTag } from '../NameTag';
import { Button, useUI } from '../ui';
import { Mirror, PhotoBadge, QuietLink, TrayTitle } from './Mirror';
import {
  ORIGINAL,
  pendingGarments,
  readyGarments,
  shownView,
  type TryOnGarment,
  type TryOnSession,
} from './session';
import { GarmentArt, Tile, TileRail } from './Tile';

const SMALL = { width: 76, height: 88 } as const;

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

/** What can be looked at: the person's photo, each picture made, those on their way, and one more. */
function CompareRail({
  session,
  current,
  onPick,
  onAnother,
}: {
  session: TryOnSession;
  /** The view in the frame; none while two are shown side by side. */
  current?: string;
  onPick: (key: string, name: string) => void;
  onAnother: () => void;
}) {
  const copy = useCopy().tryOn;
  const person = session.personUri;
  return (
    <TileRail>
      <Tile
        {...SMALL}
        art={
          person ? (
            <Image
              accessible={false}
              source={{ uri: person }}
              resizeMode="cover"
              style={StyleSheet.absoluteFill}
            />
          ) : undefined
        }
        label={copy.myPhoto}
        selected={current === ORIGINAL}
        onPress={() => onPick(ORIGINAL, copy.myPhoto)}
      />
      {readyGarments(session).map((item) => (
        <Tile
          key={item.key}
          {...SMALL}
          art={<GarmentArt garment={item} />}
          label={item.name}
          selected={current === item.key}
          onPress={() => onPick(item.key, item.name)}
        />
      ))}
      {pendingGarments(session).map((item) => (
        <Tile
          key={item.key}
          {...SMALL}
          art={<GarmentArt garment={item} />}
          label={item.name}
          status="pending"
          disabled
          onPress={() => {}}
        />
      ))}
      <Tile {...SMALL} mark="+" label={copy.another} onPress={onAnother} />
    </TileRail>
  );
}

/** The decision's last step, for a garment that is in the closet. */
function WearButton({
  garment,
  onWear,
}: {
  garment?: TryOnGarment;
  onWear?: (itemId: string) => void;
}) {
  const copy = useCopy().tryOn;
  const itemId = garment?.itemId;
  if (!itemId || !onWear) return null;
  return (
    <Button
      label={copy.wearThis}
      onPress={() => onWear(itemId)}
      style={styles.main}
    />
  );
}

/** What the frame holds now and how to say it: a result is approximate, a simulation is one. */
function inView(
  session: TryOnSession,
  copy: Copy['tryOn'],
  sideBySide: boolean,
) {
  const shown = shownView(session);
  const results = readyGarments(session).flatMap((item) => {
    const variant = session.variants[item.key];
    return variant?.status === 'ready' ? [variant] : [];
  });
  const garment = shown.garment;
  const simulated = sideBySide
    ? results.some((variant) => variant.simulated)
    : shown.simulated;
  const named = (name: string) =>
    shown.simulated ? copy.simulatedLabel(name) : copy.resultLabel(name);
  return {
    shown,
    pictures: [
      ...(session.personUri ? [session.personUri] : []),
      ...results.map((variant) => variant.imageUri),
    ],
    label: garment ? named(garment.name) : copy.personLabel,
    badge:
      sideBySide || garment
        ? simulated
          ? copy.simulated
          : copy.approximate
        : undefined,
  };
}

/**
 * The person's photo and every picture already made, in the same frame. A tap switches among
 * them and asks for nothing new; each picture says it is approximate, a simulation says it is
 * one, and the decision ends by wearing one of them.
 */
export function CompareStage({
  session,
  insets,
  onView,
  onAnother,
  onWear,
  onClose,
}: {
  session: TryOnSession;
  insets: EdgeInsets;
  onView: (view: string) => void;
  onAnother: () => void;
  /** Offered for a closet garment: builds an outfit around the one in view. */
  onWear?: (itemId: string) => void;
  onClose: () => void;
}) {
  const { s } = useUI();
  const copy = useCopy().tryOn;
  const feedback = useFeedback();
  const [split, setSplit] = useState(false);
  const canSplit = readyGarments(session).length >= 2;
  const sideBySide = split && canSplit;
  const { shown, pictures, label, badge } = inView(session, copy, sideBySide);
  const garment = shown.garment;
  const title = sideBySide ? copy.sideBySide : (garment?.name ?? copy.myPhoto);
  function view(key: string, name: string) {
    setSplit(false);
    if (key === session.view) return;
    feedback.selection();
    onView(key);
    AccessibilityInfo.announceForAccessibility(copy.viewing(name));
  }
  return (
    <Mirror
      insets={insets}
      pictures={pictures}
      shown={shown.uri}
      label={label}
      onClose={onClose}
      action={badge ? <PhotoBadge label={badge} /> : null}
      overlay={
        sideBySide ? (
          <SideBySide session={session} />
        ) : garment && shown.simulated ? (
          <SimulatedGarment garment={garment} />
        ) : null
      }
    >
      <TrayTitle
        trailing={
          canSplit ? (
            <QuietLink
              label={sideBySide ? copy.oneByOne : copy.sideBySide}
              onPress={() => setSplit((value) => !value)}
            />
          ) : null
        }
      >
        {title}
      </TrayTitle>
      <CompareRail
        session={session}
        current={sideBySide ? undefined : session.view}
        onPick={view}
        onAnother={onAnother}
      />
      {garment ? (
        <Text style={[s.subtitle, styles.note]}>{copy.fitNote}</Text>
      ) : null}
      {/* Side by side there is no single garment in view to decide on. */}
      <WearButton garment={sideBySide ? undefined : garment} onWear={onWear} />
    </Mirror>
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
