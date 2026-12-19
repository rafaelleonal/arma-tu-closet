import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ACTIVITY_LOOK, type ActivityId } from '../../domain';
import { useCopy } from '../../i18n';
import { useFeedback } from '../Feedback';
import { Tenue } from '../Tenue';
import type { Scene } from '../TenueScene';
import { useUI } from '../ui';

export const activityScenes: Partial<Record<ActivityId, Scene>> = {
  home: 'coffee',
  study: 'matcha',
  exercise: 'shaker',
  leisure: 'oversized',
  social: 'bow',
  events: 'bag',
};

/**
 * Activities as two columns of small cards, each with Tenue dressed for it. `multiple` edits a
 * routine (checkboxes); `single` picks today's plan (radio buttons).
 */
export function ActivityGrid({
  options,
  selected,
  mode,
  compact = false,
  onToggle,
}: {
  options: readonly ActivityId[];
  selected: readonly ActivityId[];
  mode: 'multiple' | 'single';
  compact?: boolean;
  onToggle: (activity: ActivityId) => void;
}) {
  const rows: ActivityId[][] = [];
  for (let index = 0; index < options.length; index += 2)
    rows.push(options.slice(index, index + 2));
  return (
    <View
      accessibilityRole={mode === 'single' ? 'radiogroup' : undefined}
      style={{ gap: 10 }}
    >
      {rows.map((row) => (
        <View key={row.join()} style={styles.row}>
          {row.map((activity) => (
            <ActivityCard
              key={activity}
              activity={activity}
              mode={mode}
              compact={compact}
              selected={selected.includes(activity)}
              onPress={() => onToggle(activity)}
            />
          ))}
          {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
        </View>
      ))}
    </View>
  );
}

function ActivityCard({
  activity,
  mode,
  compact,
  selected,
  onPress,
}: {
  activity: ActivityId;
  mode: 'multiple' | 'single';
  compact: boolean;
  selected: boolean;
  onPress: () => void;
}) {
  const { palette } = useUI();
  const feedback = useFeedback();
  const copy = useCopy().activities[activity];
  const state =
    mode === 'single' ? { selected, checked: selected } : { checked: selected };
  return (
    <Pressable
      accessibilityRole={mode === 'single' ? 'radio' : 'checkbox'}
      accessibilityState={state}
      aria-checked={selected}
      accessibilityLabel={copy.label}
      accessibilityHint={copy.hint}
      onPress={() => {
        feedback.selection();
        onPress();
      }}
      style={({ pressed }) => [
        styles.card,
        compact ? styles.compact : styles.regular,
        {
          backgroundColor: palette.white,
          borderColor: selected ? palette.rust : palette.line,
          borderWidth: selected ? 1.5 : 1,
        },
        pressed && { opacity: 0.78, transform: [{ scale: 0.98 }] },
      ]}
    >
      <View
        style={[
          styles.check,
          selected
            ? { backgroundColor: palette.rust, borderColor: palette.rust }
            : { borderColor: palette.line },
        ]}
      >
        {selected ? (
          <Text style={[styles.mark, { color: palette.paper }]}>✓</Text>
        ) : null}
      </View>
      <Tenue
        kind={ACTIVITY_LOOK[activity]}
        scene={activityScenes[activity]}
        mood={selected ? 'happy' : activity === 'exercise' ? 'wink' : 'neutral'}
        size={compact ? 48 : 64}
      />
      <Text
        numberOfLines={2}
        style={[
          styles.label,
          { color: palette.ink, fontWeight: selected ? '700' : '600' },
        ]}
      >
        {copy.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  card: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    paddingHorizontal: 10,
  },
  regular: { minHeight: 112, paddingVertical: 10, gap: 4 },
  compact: { minHeight: 88, paddingVertical: 8, gap: 2 },
  check: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: { fontSize: 12, fontWeight: '700', lineHeight: 14 },
  label: { fontSize: 14, textAlign: 'center' },
});
