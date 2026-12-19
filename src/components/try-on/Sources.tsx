import React from 'react';
import { ScrollView, Text } from 'react-native';
import { Button, useUI } from '../ui';
import { useCopy } from '../../i18n';
import { garmentsFor, type Slot } from './looks';
import { Tile, TileRail, GarmentArt } from './Tile';
import type { useStudio } from './useStudio';
import type { StudioProps } from './PickStage';

export function Sources({
  slot,
  studio,
  flow,
}: {
  slot: Slot;
  studio: ReturnType<typeof useStudio>;
  flow: StudioProps;
}) {
  const t = useCopy();
  const { palette: p } = useUI();
  const current = flow.session.garments.find(
    (g) => g.key === studio.draft[slot],
  );
  const options = garmentsFor(flow.session.garments, slot);
  const pick = (camera: boolean) => {
    studio.setAdding(undefined);
    flow.onPickGarment(camera, slot);
  };
  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: 'center',
        padding: 18,
        gap: 10,
      }}
    >
      <Text
        style={{
          fontSize: 20,
          fontWeight: '600',
          textAlign: 'center',
          color: p.ink,
        }}
      >
        {current?.name ?? t.tryOn.slots[slot]}
      </Text>
      {options.length ? (
        <TileRail>
          {options.map((g) => (
            <Tile
              key={g.key}
              label={g.name}
              selected={current === g}
              art={<GarmentArt garment={g} />}
              onPress={() =>
                current === g ? studio.setAdding(undefined) : studio.choose(g)
              }
            />
          ))}
        </TileRail>
      ) : null}
      <Button
        label={t.photo.choose}
        onPress={() => pick(false)}
        disabled={flow.picking}
      />
      <Button
        secondary
        label={t.photo.take}
        onPress={() => pick(true)}
        disabled={flow.picking}
      />
      {current ? (
        <Button
          secondary
          label={t.tryOn.clearPart}
          onPress={() => studio.choose(current)}
        />
      ) : null}
      <Button
        secondary
        label={t.common.back}
        onPress={() => studio.setAdding(undefined)}
      />
    </ScrollView>
  );
}
