import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { useCopy } from '../../i18n';
import { Bubble } from '../Bubble';
import { CrewSticker } from '../onboarding/CrewSticker';
import { Button, useUI } from '../ui';
import { Mirror, TrayTitle } from './Mirror';
import { garmentStatus, selectedGarments, type TryOnSession } from './session';
import { GarmentArt, Tile, TileRail } from './Tile';

/**
 * The wait keeps the person's photo on screen. Each garment says when it is ready, and one that
 * is can be opened while another is still on its way. There is always a way out.
 */
export function WaitingStage({
  session,
  insets,
  onView,
  onCancel,
  onClose,
}: {
  session: TryOnSession;
  insets: EdgeInsets;
  onView: (key: string) => void;
  onCancel: () => void;
  onClose: () => void;
}) {
  const { s } = useUI();
  const t = useCopy();
  const copy = t.tryOn;
  const garments = selectedGarments(session);
  const ready = garments.filter(
    (garment) => garmentStatus(session, garment.key) === 'ready',
  ).length;
  const person = session.personUri;
  return (
    <Mirror
      insets={insets}
      pictures={person ? [person] : []}
      shown={person}
      label={copy.personLabel}
      onClose={onClose}
      overlay={
        <View pointerEvents="none" style={styles.say}>
          <CrewSticker
            kind="jacket"
            size={72}
            style={{ transform: [{ rotate: '-5deg' }] }}
          />
          <Bubble tail="left">{copy.waitingSay}</Bubble>
        </View>
      }
    >
      <View accessibilityLiveRegion="polite">
        <TrayTitle>
          {ready ? copy.progress(ready, garments.length) : copy.generating}
        </TrayTitle>
      </View>
      <TileRail>
        {garments.map((garment) => {
          const done = garmentStatus(session, garment.key) === 'ready';
          return (
            <Tile
              key={garment.key}
              art={<GarmentArt garment={garment} />}
              label={done ? `${garment.name} · ${copy.ready}` : garment.name}
              selected={done}
              status={done ? 'ready' : 'pending'}
              disabled={!done}
              onPress={() => onView(garment.key)}
            />
          );
        })}
      </TileRail>
      <Text style={[s.subtitle, { fontSize: 13 }]}>{copy.generatingHint}</Text>
      <Button secondary label={copy.cancel} onPress={onCancel} />
    </Mirror>
  );
}

const styles = StyleSheet.create({
  // At the foot of the photo, clear of the face.
  say: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
