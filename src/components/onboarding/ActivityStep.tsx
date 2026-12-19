import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ACTIVITY_IDS, type ActivityId } from '../../domain';
import { useCopy } from '../../i18n';
import { useFeedback } from '../Feedback';
import { useUI } from '../ui';
import { Question } from './OnboardingChrome';

export function ActivityStep({
  selected,
  onToggle,
}: {
  selected: ActivityId[];
  onToggle: (activity: ActivityId) => void;
}) {
  const t = useCopy();
  const { palette: p } = useUI();
  const feedback = useFeedback();
  return (
    <>
      <Question
        title={t.onboarding.routineTitle}
        hint={t.onboarding.routineHint}
      />
      <View style={styles.grid}>
        {ACTIVITY_IDS.map((id) => {
          const checked = selected.includes(id);
          const { label, hint } = t.activities[id];
          return (
            <Pressable
              key={id}
              accessibilityRole="checkbox"
              accessibilityLabel={label}
              accessibilityHint={hint}
              accessibilityState={{ checked }}
              aria-checked={checked}
              onPress={() => {
                feedback.selection();
                onToggle(id);
              }}
              style={({ pressed }) => [
                styles.choice,
                {
                  backgroundColor: checked ? p.ink : p.white,
                  borderColor: checked ? p.ink : p.line,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '500',
                  color: checked ? p.onInk : p.ink,
                  flexShrink: 1,
                }}
              >
                {label}
              </Text>
              <Text
                accessible={false}
                style={{ fontSize: 16, color: checked ? p.onInk : p.muted }}
              >
                {checked ? '✓' : '+'}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}
const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  choice: {
    flexBasis: '46%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 4,
    borderRadius: 16,
    borderWidth: 1,
  },
});
