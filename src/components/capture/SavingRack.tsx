import React, { useEffect, useEffectEvent, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { useCopy } from '../../i18n';
import { AtelierStage } from '../atelier/AtelierStage';
import { ClothesRack } from '../atelier/ClothesRack';
import { Button, useUI } from '../ui';
import { useFeedback } from '../Feedback';
import type { SaveProgress } from './useCaptureBatch';

export function SavingRack({
  progress,
  count,
  insets,
  onClose,
}: {
  progress: NonNullable<SaveProgress>;
  count: number;
  insets: EdgeInsets;
  onClose: () => void;
}) {
  const { palette } = useUI();
  const { reduceMotion } = useFeedback();
  const t = useCopy();
  const copy = t.capture;
  const { saved, prepared } = progress;
  const [start] = useState(() => Date.now());
  const finish = useEffectEvent(onClose);
  // A fast save can show the whole gesture. The user can leave as soon as the write succeeds.
  useEffect(() => {
    if (!saved) return;
    const remaining = reduceMotion ? 0 : 2700 - (Date.now() - start);
    const timer = setTimeout(() => finish(), Math.max(1500, remaining));
    return () => clearTimeout(timer);
  }, [saved, start, reduceMotion]);

  const subtitle = saved
    ? copy.batchSaved(count)
    : prepared < count
      ? copy.batchProgress(prepared + 1, count)
      : copy.batchWriting;

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.paper,
        paddingTop: insets.top,
      }}
    >
      <ScrollView contentContainerStyle={styles.body}>
        <AtelierStage
          title={saved ? copy.batchDone : copy.batchSaving}
          subtitle={subtitle}
        >
          <ClothesRack pair={count === 2} />
        </AtelierStage>
        <View aria-hidden style={styles.dots}>
          {Array.from({ length: count }, (_, i) => (
            <View
              key={i}
              style={{
                width: !saved && i === prepared ? 24 : 6,
                height: 6,
                borderRadius: 6,
                backgroundColor: i <= prepared ? palette.rust : palette.line,
              }}
            />
          ))}
        </View>
      </ScrollView>
      <View
        style={{
          minHeight: 52,
          marginHorizontal: 22,
          marginBottom: insets.bottom + 16,
        }}
      >
        {saved && (
          <Button
            label={t.today.goToCloset}
            onPress={onClose}
            style={styles.button}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 18,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 58,
    gap: 7,
  },
  button: { minHeight: 52, borderRadius: 26 },
});
