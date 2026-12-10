import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { OCCASIONS, type Occasion } from '../../domain';
import { useFeedback } from '../Feedback';
import { useUI } from '../ui';
import { Guide } from './Guide';
import type { StepProps } from './types';
import { useCopy } from '../../i18n';

/** One occasion, the one Hoy starts from; it changes the day's ideas right away. */
export function OccasionStep({ data, onChange }: StepProps) {
  const t = useCopy();
  const feedback = useFeedback();
  const copy = t.onboarding;
  function choose(occasion: Occasion) {
    feedback.selection();
    onChange({ context: { ...data.context, occasion } });
  }
  return (
    <>
      <Guide mood="look" say={copy.occasionSay} title={copy.occasionQuestion} />
      <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
        {OCCASIONS.map((occasion) => (
          <OccasionRow
            key={occasion}
            label={t.occasions[occasion]}
            hint={copy.occasionHints[occasion]}
            selected={data.context.occasion === occasion}
            onPress={() => choose(occasion)}
          />
        ))}
      </View>
    </>
  );
}

function OccasionRow({
  label,
  hint,
  selected,
  onPress,
}: {
  label: string;
  hint: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { palette } = useUI();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      aria-checked={selected}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: palette.white,
          borderColor: selected ? palette.ink : palette.line,
          borderWidth: selected ? 2 : 1,
        },
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.label, { color: palette.ink }]}>{label}</Text>
        <Text style={{ color: palette.muted, fontSize: 13 }}>{hint}</Text>
      </View>
      <View
        style={[
          styles.radio,
          selected
            ? { borderWidth: 7, borderColor: palette.ink }
            : { borderWidth: 1.5, borderColor: palette.line },
        ]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 64,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 18,
  },
  label: { fontSize: 16, fontWeight: '600' },
  radio: { width: 22, height: 22, borderRadius: 11 },
});
