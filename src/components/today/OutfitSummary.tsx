import React, { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import type { Outfit } from '../../domain';
import { parseWarning } from '../../domain/reasons';
import { useCopy, warningText, reasonText } from '../../i18n';
import { Sheet } from '../Sheet';
import { useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';
import { Link } from '../try-on/StudioControls';
import { outfitTitle } from './outfitTitle';

type Props = {
  outfit: Outfit;
  /** Where this outfit stands with the mirror, in a few words. */
  note: string;
  index: number;
  count: number;
  move: (step: number) => void;
  showReasons: boolean;
  onDismiss?: () => void;
};
/** The outfit's name between the arrows that change it. Touching it opens the details. */
export function OutfitSummary({
  outfit,
  note,
  index,
  count,
  move,
  showReasons,
  onDismiss,
}: Props) {
  const [details, open] = useState(false);
  const t = useCopy(),
    c = t.tryOn;
  const { palette: p } = useUI();
  const title = outfitTitle(outfit, t);
  const notes = outfit.warnings.filter(
    (w) => parseWarning(w)?.kind !== 'worn-recently',
  );
  const several = count > 1;
  const place = several ? c.placeOf(index + 1, count) : '';
  return (
    <>
      <View style={styles.row}>
        {several && <Arrow label={c.previousOutfit} onPress={() => move(-1)} />}
        <Pressable
          accessibilityRole="button"
          accessibilityHint={t.today.outfitDetails}
          style={styles.title}
          onPress={() => open(true)}
        >
          <Text
            accessibilityLiveRegion="polite"
            numberOfLines={1}
            style={{
              fontSize: 18,
              fontWeight: '600',
              letterSpacing: -0.45,
              color: p.ink,
              textAlign: 'center',
            }}
          >
            {title}
          </Text>
          <Text
            style={{
              fontSize: 13,
              lineHeight: 18,
              color: p.muted,
              marginTop: 1,
              textAlign: 'center',
            }}
          >
            {[note, place].filter(Boolean).join(' · ')}
          </Text>
        </Pressable>
        {several && <Arrow next label={c.nextOutfit} onPress={() => move(1)} />}
      </View>
      {notes.map((w) => (
        <Text key={w} style={{ color: p.rust, fontSize: 13, marginBottom: 6 }}>
          {warningText(t, w)}
        </Text>
      ))}
      {details && (
        <Sheet title={title} onClose={() => open(false)}>
          <Text style={{ color: p.ink, fontSize: 17, lineHeight: 24 }}>
            {outfit.items.map((i) => i.name).join(' · ')}
          </Text>
          {outfit.warnings.map((w) => (
            <Text key={w} style={{ marginTop: 12, color: p.muted }}>
              {warningText(t, w)}
            </Text>
          ))}
          {showReasons &&
            outfit.reasons.map((r) => (
              <Text key={r} style={{ marginTop: 12, color: p.muted }}>
                {reasonText(t, r)}
              </Text>
            ))}
          {onDismiss && (
            <View style={{ marginTop: 16 }}>
              <Link
                label={t.today.dismissIdea}
                onPress={() => {
                  open(false);
                  onDismiss();
                }}
              />
            </View>
          )}
        </Sheet>
      )}
    </>
  );
}

function Arrow({
  label,
  next = false,
  onPress,
}: {
  label: string;
  next?: boolean;
  onPress: () => void;
}) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, pressed && { opacity: 0.6 }]}
    >
      <WardrobeIcon name={next ? 'next' : 'back'} color={p.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
  },
  title: { flex: 1, minHeight: 44, justifyContent: 'center' },
  arrow: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
