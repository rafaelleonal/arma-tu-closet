import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Button, useUI } from '../ui';
import { useCopy } from '../../i18n';

const STEPS = 5;
export const LAST_STEP = STEPS - 1;

export function StepHeader({
  step,
  onGo,
  onClose,
}: {
  step: number;
  onGo: (step: number) => void;
  onClose?: () => void;
}) {
  const { palette: p } = useUI();
  const t = useCopy();
  return (
    <View style={styles.header}>
      {step > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.common.back}
          onPress={() => onGo(step - 1)}
          style={styles.control}
        >
          <Text style={{ fontSize: 24, color: p.ink }}>←</Text>
        </Pressable>
      ) : (
        <View style={styles.control} />
      )}
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={t.onboarding.stepLabel(step + 1, STEPS)}
        accessibilityValue={{ min: 1, max: STEPS, now: step + 1 }}
        style={styles.dots}
      >
        {Array.from({ length: STEPS }, (_, i) => (
          <View
            key={i}
            style={{
              height: 6,
              width: step === i ? 24 : 6,
              borderRadius: 4,
              backgroundColor: i <= step ? p.rust : p.line,
            }}
          />
        ))}
      </View>
      {onClose ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.onboarding.closeLabel}
          onPress={onClose}
          style={styles.control}
        >
          <Text style={{ fontSize: 24, color: p.ink }}>×</Text>
        </Pressable>
      ) : (
        <View style={styles.control} />
      )}
    </View>
  );
}

export function Question({ title, hint }: { title: string; hint?: string }) {
  const { palette, s } = useUI();
  const small = useWindowDimensions().width < 360;
  return (
    <View style={[styles.question, small && { marginBottom: 14 }]}>
      <Text
        accessibilityRole="header"
        style={[
          styles.title,
          small && { fontSize: 25, lineHeight: 30 },
          { color: palette.ink },
        ]}
      >
        {title}
      </Text>
      {hint ? <Text style={[s.subtitle, styles.hint]}>{hint}</Text> : null}
    </View>
  );
}

export function StepFooter({
  step,
  onGo,
  hasActivities,
}: {
  step: number;
  onGo: (step: number) => void;
  hasActivities: boolean;
}) {
  const { palette } = useUI();
  const t = useCopy();
  return (
    <View style={styles.footer}>
      <Pressable
        accessibilityRole="button"
        onPress={() => onGo(step + 1)}
        style={styles.later}
      >
        <Text
          style={{ fontSize: 14, color: palette.muted, textAlign: 'center' }}
        >
          {t.onboarding.later}
        </Text>
      </Pressable>
      <Button
        label={
          step === 2
            ? hasActivities
              ? t.onboarding.routineNext
              : t.onboarding.routineContinue
            : t.onboarding.next[step]
        }
        onPress={() => onGo(step + 1)}
        style={styles.next}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  control: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  question: { gap: 9, marginBottom: 22 },
  title: {
    fontSize: 30,
    lineHeight: 35,
    fontWeight: '600',
    letterSpacing: -1,
    textAlign: 'center',
  },
  hint: { fontSize: 15, textAlign: 'center' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 10,
  },
  later: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  next: { flex: 1.4, borderRadius: 28, minHeight: 54, paddingHorizontal: 10 },
});
