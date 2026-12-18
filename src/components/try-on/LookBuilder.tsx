import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { SLOTS, coversBottom, type LookDraft, type Slot } from './looks';
import { MAX_SELECTED, type TryOnGarment } from './session';
import { GarmentArt } from './Tile';

/** Look 1, Look 2… and a dashed + to start another, up to three. */
export function LookTabs({
  count,
  active,
  onSelect,
  onAdd,
}: {
  count: number;
  active: number;
  onSelect: (index: number) => void;
  onAdd: () => void;
}) {
  const { palette } = useUI();
  const copy = useCopy().tryOn;
  return (
    <View style={styles.tabs}>
      {Array.from({ length: count }, (_, index) => {
        const selected = index === active;
        return (
          <Pressable
            key={index}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onSelect(index)}
            style={[
              styles.tab,
              {
                borderColor: selected ? palette.rust : palette.line,
                backgroundColor: selected ? palette.rust : palette.white,
              },
            ]}
          >
            <Text
              style={{
                color: selected ? palette.onInk : palette.ink,
                fontWeight: '600',
                fontSize: 14,
              }}
            >
              {copy.lookName(index + 1)}
            </Text>
          </Pressable>
        );
      })}
      {count < MAX_SELECTED ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.addLook}
          onPress={onAdd}
          style={[styles.add, { borderColor: palette.line }]}
        >
          <Text style={{ color: palette.muted, fontSize: 20 }}>+</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** The four parts of the look being built; the one being chosen is marked. */
export function SlotGrid({
  draft,
  garments,
  active,
  onSelect,
}: {
  draft: LookDraft;
  garments: TryOnGarment[];
  active: Slot;
  onSelect: (slot: Slot) => void;
}) {
  const { palette } = useUI();
  const copy = useCopy().tryOn;
  const covered = coversBottom(draft, garments);
  return (
    <View style={styles.grid}>
      {SLOTS.map((slot) => {
        const garment = garments.find((item) => item.key === draft[slot]);
        const included = slot === 'bottom' && covered;
        const selected = slot === active;
        const name = copy.slots[slot];
        return (
          <Pressable
            key={slot}
            accessibilityRole="button"
            accessibilityLabel={
              garment ? `${name}: ${garment.name}` : copy.chooseSlot(name)
            }
            accessibilityState={{ selected, disabled: included }}
            disabled={included}
            onPress={() => onSelect(slot)}
            style={[
              styles.slot,
              {
                borderColor: selected ? palette.rust : palette.line,
                borderWidth: selected ? 2 : 1,
                borderStyle: garment || included ? 'solid' : 'dashed',
                backgroundColor: garment ? palette.white : 'transparent',
                opacity: included ? 0.5 : 1,
              },
            ]}
          >
            {garment ? (
              <GarmentArt garment={garment} style={styles.art} />
            ) : (
              <Text style={{ color: palette.muted, fontSize: 22 }}>
                {included ? '' : '+'}
              </Text>
            )}
            <Text style={{ color: palette.muted, fontSize: 12 }}>
              {included
                ? copy.included
                : slot === 'layer'
                  ? `${name} · ${copy.optional}`
                  : name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 8 },
  tab: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
  },
  add: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  art: { width: '100%', borderRadius: 14, overflow: 'hidden' },
  slot: {
    width: '48%',
    flexGrow: 1,
    height: 104,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 6,
  },
});
