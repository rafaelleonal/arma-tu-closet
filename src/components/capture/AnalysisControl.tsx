import React from 'react';
import { Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { Button, useUI } from '../ui';

export function AnalysisControl({
  available,
  cloud,
  count,
  analyzing,
  disabled,
  onAnalyze,
  onCancel,
}: {
  available: boolean;
  cloud: boolean;
  count: number;
  analyzing: boolean;
  disabled: boolean;
  onAnalyze: () => void;
  onCancel: () => void;
}) {
  const t = useCopy();
  const { palette } = useUI();
  // Store builds have no analysis: the person simply fills in the garment.
  if (!available) return null;
  return (
    <View style={{ gap: 8, marginBottom: 12 }}>
      <Text style={{ color: palette.muted, fontSize: 12, lineHeight: 17 }}>
        {cloud
          ? t.capture.analysisPrivacyCloud(count)
          : t.capture.analysisPrivacy(count)}
      </Text>
      <Button
        secondary
        label={
          analyzing ? t.photo.cancelAnalysis : t.capture.analyzePhotos(count)
        }
        disabled={disabled || (!analyzing && count === 0)}
        onPress={analyzing ? onCancel : onAnalyze}
      />
      {analyzing ? (
        <Text accessibilityLiveRegion="polite" style={{ color: palette.muted }}>
          {t.photo.analyzing}
        </Text>
      ) : null}
    </View>
  );
}
