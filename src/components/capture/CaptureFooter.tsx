import React from 'react';
import { Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { Button, useUI } from '../ui';
import { draftComplete } from './batch';
import type { useCaptureBatch } from './useCaptureBatch';

export function CaptureFooter({
  batch,
  bottom,
}: {
  batch: ReturnType<typeof useCaptureBatch>;
  bottom: number;
}) {
  const t = useCopy();
  const { palette } = useUI();
  const pending = batch.drafts.filter((item) => !item.reviewed).length;
  const multiple = batch.drafts.length > 1;
  const incomplete =
    !batch.drafts.every(draftComplete) || (multiple && pending > 0);
  return (
    <View
      style={{
        gap: 8,
        borderTopWidth: 1,
        paddingHorizontal: 20,
        paddingTop: 14,
        backgroundColor: palette.white,
        borderColor: palette.line,
        paddingBottom: bottom + 16,
      }}
    >
      {batch.error ? (
        <Text accessibilityRole="alert" style={{ color: palette.rust }}>
          {batch.error}
        </Text>
      ) : null}
      {multiple && pending > 0 ? (
        <Text style={{ color: palette.muted, fontSize: 12 }}>
          {t.capture.reviewRemaining(pending)}
        </Text>
      ) : null}
      <Button
        label={
          batch.saving
            ? t.photo.saving
            : t.capture.saveBatch(batch.drafts.length)
        }
        disabled={batch.saving || batch.analyzing || incomplete}
        onPress={() => void batch.save()}
      />
    </View>
  );
}
