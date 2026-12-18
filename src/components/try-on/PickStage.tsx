import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import type { Category } from '../../domain';
import type { TryOnPhotoProblem } from '../../hooks/useTryOn';
import { useCopy } from '../../i18n';
import { Button, useUI } from '../ui';
import { LookTabs, SlotGrid } from './LookBuilder';
import {
  garmentsFor,
  initialDrafts,
  looksFrom,
  toggleInDraft,
  type LookDraft,
  type Slot,
} from './looks';
import { FloatingButton, Mirror, TrayTitle } from './Mirror';
import { photoProblemText } from './PhotoStage';
import { MAX_SELECTED, type TryOnGarment, type TryOnSession } from './session';
import { GarmentArt, Tile, TileRail } from './Tile';

/** What a photographed garment counts as, by the part it was taken for. */
const SLOT_CATEGORY: Record<Slot, Category> = {
  top: 'top',
  bottom: 'bottom',
  shoes: 'shoes',
  layer: 'layer',
};

/**
 * «Yo elijo mis prendas»: the person builds up to three looks, part by part, as in Armar outfit.
 * Each look becomes one picture. Nothing is sent from here.
 */
export function PickStage({
  session,
  insets,
  problem,
  picking,
  onLooks,
  onPickGarment,
  onRetake,
  onResetBase,
  onClose,
}: {
  session: TryOnSession;
  insets: EdgeInsets;
  problem?: TryOnPhotoProblem;
  picking: boolean;
  /** The looks to try; the flow then goes on to the confirmation. */
  onLooks: (looks: TryOnGarment[]) => void;
  onPickGarment: (camera: boolean, category: Category) => void;
  onRetake: () => void;
  onResetBase: () => void;
  onClose: () => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const copy = t.tryOn;
  const garments = session.garments;
  const [drafts, setDrafts] = useState<LookDraft[]>(() =>
    initialDrafts(garments, session.selectedKeys),
  );
  const [active, setActive] = useState(0);
  const [slot, setSlot] = useState<Slot>('top');
  const [adding, setAdding] = useState(false);
  const draft = drafts[active] ?? {};
  const options = garmentsFor(garments, slot);
  const looks = looksFrom(drafts, garments, copy.lookName);
  const person = session.personUri;
  const error = photoProblemText(t, problem);
  const edit = (next: LookDraft) =>
    setDrafts((values) =>
      values.map((value, index) => (index === active ? next : value)),
    );
  const pick = (camera: boolean) => {
    setAdding(false);
    onPickGarment(camera, SLOT_CATEGORY[slot]);
  };
  return (
    <Mirror
      insets={insets}
      pictures={person ? [person] : []}
      shown={person}
      label={copy.personLabel}
      onClose={onClose}
      action={
        <FloatingButton label={copy.changePhoto} onPress={onRetake}>
          <Svg
            width={20}
            height={20}
            viewBox="0 0 24 24"
            fill="none"
            stroke={palette.ink}
            strokeWidth={2}
            strokeLinejoin="round"
          >
            <Path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <Circle cx={12} cy={13} r={3.5} />
          </Svg>
        </FloatingButton>
      }
    >
      <TrayTitle>{copy.pickMine}</TrayTitle>
      {session.originalUri && session.originalUri !== person ? (
        <View style={styles.base}>
          <Text style={{ color: palette.muted, flex: 1 }}>
            {copy.usingResult}
          </Text>
          <Button
            secondary
            small
            label={copy.resetBase}
            onPress={onResetBase}
          />
        </View>
      ) : null}
      <LookTabs
        count={drafts.length}
        active={active}
        onSelect={setActive}
        onAdd={() => {
          if (drafts.length >= MAX_SELECTED) return;
          setDrafts((values) => [...values, {}]);
          setActive(drafts.length);
          setSlot('top');
        }}
      />
      <SlotGrid
        draft={draft}
        garments={garments}
        active={slot}
        onSelect={setSlot}
      />
      <TileRail>
        {options.map((garment) => (
          <Tile
            key={garment.key}
            art={<GarmentArt garment={garment} />}
            label={garment.name}
            accessibilityLabel={copy.selectGarment(garment.name)}
            selected={draft[slot] === garment.key}
            onPress={() => edit(toggleInDraft(draft, garment))}
          />
        ))}
        <Tile
          mark="+"
          label={copy.addGarment}
          accessibilityLabel={copy.photographGarment}
          onPress={() => setAdding((value) => !value)}
        />
      </TileRail>
      {!options.length ? (
        <Text style={{ color: palette.muted, fontSize: 13 }}>
          {copy.noneForSlot}
        </Text>
      ) : null}
      {adding ? (
        <View style={styles.sources}>
          <Button
            secondary
            label={t.photo.take}
            disabled={picking}
            onPress={() => pick(true)}
            style={{ flex: 1 }}
          />
          <Button
            secondary
            label={t.photo.choose}
            disabled={picking}
            onPress={() => pick(false)}
            style={{ flex: 1 }}
          />
        </View>
      ) : null}
      {error ? (
        <Text
          accessibilityRole="alert"
          style={{ color: palette.rust, fontSize: 13 }}
        >
          {error}
        </Text>
      ) : null}
      <Button
        label={looks.length ? copy.tryLooks(looks.length) : copy.pickFirst}
        disabled={!person || !looks.length}
        onPress={() => onLooks(looks)}
        style={styles.main}
      />
    </Mirror>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sources: { flexDirection: 'row', gap: 10 },
  main: { minHeight: 56, borderRadius: 28 },
});
