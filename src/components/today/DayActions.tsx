import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Outfit } from '../../domain';
import type { DailyChoice } from '../../screens/useDailyChoice';
import { useCopy } from '../../i18n';
import { Tenue } from '../Tenue';
import { Link, Primary } from '../try-on/StudioControls';
import { useUI } from '../ui';
import type { CoverState } from './coverState';

/** One main action: see it on while it has not been tried, wear it afterwards. */
export function DayActions({
  state,
  outfit,
  choice,
  name,
  photo,
  onMirror,
  onFlip,
}: {
  state: CoverState;
  outfit: Outfit;
  choice: DailyChoice;
  name: string;
  /** The picture is in view rather than the clothes. */
  photo: boolean;
  onMirror: () => void;
  onFlip: () => void;
}) {
  const c = useCopy().tryOn;
  const label = mirrorLabel(c, state);
  const worn = choice.isWorn(outfit);
  const wear = () => void choice.choose(outfit);
  return (
    <>
      {label ? (
        <View style={{ marginBottom: 5 }}>
          <Primary
            label={label}
            icon={state === 'faceless' ? 'photo' : 'mirror'}
            onPress={onMirror}
          />
        </View>
      ) : null}
      {worn ? (
        <Worn outfit={outfit} name={name} onUndo={() => choice.undo(outfit)} />
      ) : label && !choice.busy ? (
        <Link label={c.wearNow} onPress={wear} />
      ) : (
        <View>
          <Primary
            label={choice.busy ? c.pendingOption : c.wearNow}
            disabled={choice.busy}
            onPress={wear}
          />
        </View>
      )}
      {state === 'tried' ? (
        <Link label={photo ? c.seeClothes : c.seePhoto} onPress={onFlip} />
      ) : null}
    </>
  );
}

/** Undefined where there is nothing to open: no fitting room, or clothes it cannot show. */
export function mirrorLabel(
  c: { seeOnMe: string; addMyPhoto: string; tryHere: string },
  state: CoverState,
) {
  if (state === 'ready') return c.seeOnMe;
  if (state === 'faceless') return c.addMyPhoto;
  return state === 'partial' ? c.tryHere : undefined;
}

function Worn({
  outfit,
  name,
  onUndo,
}: {
  outfit: Outfit;
  name: string;
  onUndo: () => void;
}) {
  const c = useCopy().tryOn;
  const { palette: p } = useUI();
  const hero =
    outfit.items.find((i) => i.category === 'layer') ??
    outfit.items.find(
      (i) => i.category === 'top' || i.category === 'one-piece',
    ) ??
    outfit.items[0];
  return (
    <View style={[styles.worn, { backgroundColor: p.art }]}>
      <Tenue mood="happy" size={54} kind={hero.kind} festive />
      <View style={{ flex: 1 }}>
        <Text style={{ color: p.ink, fontWeight: '600' }}>{c.done(name)}</Text>
        <Text style={{ color: p.muted, fontSize: 12 }}>{c.recorded}</Text>
      </View>
      <Link label={c.undo} onPress={onUndo} />
    </View>
  );
}

const styles = StyleSheet.create({
  worn: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 22,
  },
});
